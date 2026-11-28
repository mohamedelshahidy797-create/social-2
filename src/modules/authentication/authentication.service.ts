import {
    BadRequestException,
    ConflictException,
    NotFoundException,
    TooManyRequestException
} from "../../common/excption";

import { ConfirmEmailDto, LoginDto, ResendConfirmEmailDto, SignupDto } from "./dto/authentication.dto";
import { UserRepository } from "../../common/repository";
import { cacheService, CacheService } from "../../common/service";
import { encrypt, hash, compare } from "../../common/security";
import { EmailSubjectEnum, ProviderENUM } from "../../common/enum";
import {
    userEmailKey,
    userEmailTrialsKey,
    sendEmail
} from "../../common/utils/email";
import { verifyEmailTemplate } from "../../common/utils/email/email.templates";
import { createNumberOtp } from "../../common/utils/otp";
import { ACCESS_TOKEN_EXPIRES_IN, WEB_CLIENT_IDS } from "../../config";
import { TokenService, tokenService } from './../../common/service/token.service';
import { ILoginResponse, ISignupWithGmailResponse } from "./entities/authnetication.entities";
import { OAuth2Client, TokenPayload } from "google-auth-library";

export class AuthenticationService {

    private UserRepository: UserRepository;
    private cacheService: CacheService;
    private tokenService: TokenService;
    private client : OAuth2Client
    constructor() {
        this.cacheService = cacheService
        console.log("In");
        this.UserRepository = new UserRepository()
        this.tokenService = tokenService
        this.client = new OAuth2Client()
    }



async signupWithGmail({ idToken }: { idToken: string }, issuer: string):Promise<ISignupWithGmailResponse> {
    const { email, picture, name } = await this.verifyGoogleAccount(idToken)

    const existAccount = await this.UserRepository.findOne({ filter: { email:email as string } });
    if (existAccount) {
        if (existAccount.PROVIDER != ProviderENUM.GOOGLE) {
            throw new ConflictException("Invalid login provider")
        }
        return { status: 200, data: await this.tokenService.createLoginCredentials({ user: existAccount, issuer } as any) }
    }
    const user = await this.UserRepository.createOne({
        data: {
            email,
            username: name,
            image: picture,
            confirmEmail: new Date(),
            PROVIDER: ProviderENUM.GOOGLE

        }
    })
    return { status: 201, data: await this.tokenService.createLoginCredentials({ user, issuer }) }
}

async  verifyGoogleAccount(idToken:string):Promise<TokenPayload> {
    const ticket = await this.client.verifyIdToken({
        idToken,
        audience: WEB_CLIENT_IDS,
    });

    const payload = ticket.getPayload();

    if (!payload?.email_verified) {
        throw new BadRequestException("email not verified");
    }

    return payload;
}



    async sendEmailOtp({
        email,
        subject,
        expiresIn = 120,
        maxTrails = 5,
        blockInSeconds = 18000
    }: {
        email: string,
        subject: EmailSubjectEnum,
        expiresIn?: number,
        maxTrails?: number,
        blockInSeconds?: number
    }): Promise<void> {

        const code = createNumberOtp();

        const existOTP_TTL = await this.cacheService.ttl({
            key: userEmailKey({ email, subject })
        })

        const oldTrials = await this.cacheService.get({
            key: userEmailTrialsKey({ email, subject })
        }) ?? 0

        if (oldTrials >= maxTrails) {
            throw new TooManyRequestException("Max otp trials reached")
        }

        if (existOTP_TTL > 0) {
            throw new ConflictException("otp unavailable")
        }

        await this.cacheService.set({
            key: userEmailKey({ email, subject }),
            value: await hash(code.toString()),
            ttl: expiresIn
        })

        const currentTrials = await this.cacheService.incBy({
            key: userEmailTrialsKey({ email, subject })
        })

        if (currentTrials === 1) {
            await this.cacheService.expire({
                key: userEmailTrialsKey({ email, subject }),
                ttl: blockInSeconds
            })
        }

        try {
            await sendEmail({
                to: [email],
                subject,
                html: verifyEmailTemplate({
                    code,
                    subject,
                    title: subject
                })
            })
        } catch (error) {
            await this.cacheService.del({
                key: userEmailKey({ email, subject })
            })

            throw error
        }
    }


    async signup({
        email,
        password,
        username,
        phone,
        gender
    }: SignupDto["body"]): Promise<void> {

        const dublicatedAccount = await this.UserRepository.findOne({
            filter: { email },
            projection: { email: 1 },
            options: { lean: false }
        })

        if (dublicatedAccount) {
            throw new ConflictException("email already exist")
        }

        const account = {
            email,
            password: await hash(password),
            username,
            gender,
            phone: await encrypt(phone)
        }

        await this.cacheService.set({
            key: `pendingSignup::${email}`,
            value: account,
            ttl: 18000
        })

        await this.sendEmailOtp({
            email,
            subject: EmailSubjectEnum.COMFIRM_EMAIL
        })

        return
    }


    async confirmEmail({
        email,
        otp
    }: ConfirmEmailDto): Promise<void> {

        const account = await this.cacheService.get({
            key: `pendingSignup::${email}`
        })

        if (!account) {
            throw new BadRequestException(
                "Account not found or already verified"
            )
        }

        const hashedOtp = await this.cacheService.get({
            key: userEmailKey({
                email,
                subject: EmailSubjectEnum.COMFIRM_EMAIL
            })
        })

        if (!hashedOtp || !(await compare(otp.toString(), hashedOtp))) {
            throw new ConflictException("OTP expired or not found")
        }

        const dublicatedAccount = await this.UserRepository.findOne({
            filter: { email },
            projection: { email: 1 },
            options: { lean: false }
        })

        if (dublicatedAccount) {
            throw new ConflictException("email already exist")
        }

        await this.UserRepository.createOne({
            data: {
                ...account,
                confirmEmail: new Date()
            }
        })

        await this.cacheService.del({
            key: userEmailKey({
                email,
                subject: EmailSubjectEnum.COMFIRM_EMAIL
            })
        })

        await this.cacheService.del({
            key: `pendingSignup::${email}`
        })

        return
    }


    async resendConfirmEmail({
        email
    }: ResendConfirmEmailDto): Promise<void> {

        const account = await this.cacheService.get({
            key: `pendingSignup::${email}`
        })

        if (!account) {
            throw new BadRequestException(
                "Account not found or already verified"
            )
        }

        await this.sendEmailOtp({
            email,
            subject: EmailSubjectEnum.COMFIRM_EMAIL
        })

        return
    }


    
async  login  ({
    email,
    password
}:LoginDto , issuer:string):Promise<ILoginResponse>  {

    const account = await this.UserRepository.findOne({
        
        filter: { 
            email,
            PROVIDER: ProviderENUM.SYSTEM,
            confirmEmail: { $exists: true } },
        options: { lean: true }
    });

    if (!account) {
        throw new NotFoundException("invalid email", {
            cause: { status: 404 }
        });
    }

    const match = await compare(
        password,
        account.password!
    );

    if (!match) {
        throw new ConflictException("invalid password", {
            cause: { status: 404 }
        });
    }

 
    return  this.tokenService.createLoginCredentials({
        user: account as any,
        issuer
    });
};
}

export default new AuthenticationService()