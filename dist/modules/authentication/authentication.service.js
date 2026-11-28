"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthenticationService = void 0;
const excption_1 = require("../../common/excption");
const repository_1 = require("../../common/repository");
const service_1 = require("../../common/service");
const security_1 = require("../../common/security");
const enum_1 = require("../../common/enum");
const email_1 = require("../../common/utils/email");
const email_templates_1 = require("../../common/utils/email/email.templates");
const otp_1 = require("../../common/utils/otp");
const config_1 = require("../../config");
const token_service_1 = require("./../../common/service/token.service");
const google_auth_library_1 = require("google-auth-library");
class AuthenticationService {
    UserRepository;
    cacheService;
    tokenService;
    client;
    constructor() {
        this.cacheService = service_1.cacheService;
        console.log("In");
        this.UserRepository = new repository_1.UserRepository();
        this.tokenService = token_service_1.tokenService;
        this.client = new google_auth_library_1.OAuth2Client();
    }
    async signupWithGmail({ idToken }, issuer) {
        const { email, picture, name } = await this.verifyGoogleAccount(idToken);
        const existAccount = await this.UserRepository.findOne({ filter: { email: email } });
        if (existAccount) {
            if (existAccount.PROVIDER != enum_1.ProviderENUM.GOOGLE) {
                throw new excption_1.ConflictException("Invalid login provider");
            }
            return { status: 200, data: await this.tokenService.createLoginCredentials({ user: existAccount, issuer }) };
        }
        const user = await this.UserRepository.createOne({
            data: {
                email,
                username: name,
                image: picture,
                confirmEmail: new Date(),
                PROVIDER: enum_1.ProviderENUM.GOOGLE
            }
        });
        return { status: 201, data: await this.tokenService.createLoginCredentials({ user, issuer }) };
    }
    async verifyGoogleAccount(idToken) {
        const ticket = await this.client.verifyIdToken({
            idToken,
            audience: config_1.WEB_CLIENT_IDS,
        });
        const payload = ticket.getPayload();
        if (!payload?.email_verified) {
            throw new excption_1.BadRequestException("email not verified");
        }
        return payload;
    }
    async sendEmailOtp({ email, subject, expiresIn = 120, maxTrails = 5, blockInSeconds = 18000 }) {
        const code = (0, otp_1.createNumberOtp)();
        const existOTP_TTL = await this.cacheService.ttl({
            key: (0, email_1.userEmailKey)({ email, subject })
        });
        const oldTrials = await this.cacheService.get({
            key: (0, email_1.userEmailTrialsKey)({ email, subject })
        }) ?? 0;
        if (oldTrials >= maxTrails) {
            throw new excption_1.TooManyRequestException("Max otp trials reached");
        }
        if (existOTP_TTL > 0) {
            throw new excption_1.ConflictException("otp unavailable");
        }
        await this.cacheService.set({
            key: (0, email_1.userEmailKey)({ email, subject }),
            value: await (0, security_1.hash)(code.toString()),
            ttl: expiresIn
        });
        const currentTrials = await this.cacheService.incBy({
            key: (0, email_1.userEmailTrialsKey)({ email, subject })
        });
        if (currentTrials === 1) {
            await this.cacheService.expire({
                key: (0, email_1.userEmailTrialsKey)({ email, subject }),
                ttl: blockInSeconds
            });
        }
        try {
            await (0, email_1.sendEmail)({
                to: [email],
                subject,
                html: (0, email_templates_1.verifyEmailTemplate)({
                    code,
                    subject,
                    title: subject
                })
            });
        }
        catch (error) {
            await this.cacheService.del({
                key: (0, email_1.userEmailKey)({ email, subject })
            });
            throw error;
        }
    }
    async signup({ email, password, username, phone, gender }) {
        const dublicatedAccount = await this.UserRepository.findOne({
            filter: { email },
            projection: { email: 1 },
            options: { lean: false }
        });
        if (dublicatedAccount) {
            throw new excption_1.ConflictException("email already exist");
        }
        const account = {
            email,
            password: await (0, security_1.hash)(password),
            username,
            gender,
            phone: await (0, security_1.encrypt)(phone)
        };
        await this.cacheService.set({
            key: `pendingSignup::${email}`,
            value: account,
            ttl: 18000
        });
        await this.sendEmailOtp({
            email,
            subject: enum_1.EmailSubjectEnum.COMFIRM_EMAIL
        });
        return;
    }
    async confirmEmail({ email, otp }) {
        const account = await this.cacheService.get({
            key: `pendingSignup::${email}`
        });
        if (!account) {
            throw new excption_1.BadRequestException("Account not found or already verified");
        }
        const hashedOtp = await this.cacheService.get({
            key: (0, email_1.userEmailKey)({
                email,
                subject: enum_1.EmailSubjectEnum.COMFIRM_EMAIL
            })
        });
        if (!hashedOtp || !(await (0, security_1.compare)(otp.toString(), hashedOtp))) {
            throw new excption_1.ConflictException("OTP expired or not found");
        }
        const dublicatedAccount = await this.UserRepository.findOne({
            filter: { email },
            projection: { email: 1 },
            options: { lean: false }
        });
        if (dublicatedAccount) {
            throw new excption_1.ConflictException("email already exist");
        }
        await this.UserRepository.createOne({
            data: {
                ...account,
                confirmEmail: new Date()
            }
        });
        await this.cacheService.del({
            key: (0, email_1.userEmailKey)({
                email,
                subject: enum_1.EmailSubjectEnum.COMFIRM_EMAIL
            })
        });
        await this.cacheService.del({
            key: `pendingSignup::${email}`
        });
        return;
    }
    async resendConfirmEmail({ email }) {
        const account = await this.cacheService.get({
            key: `pendingSignup::${email}`
        });
        if (!account) {
            throw new excption_1.BadRequestException("Account not found or already verified");
        }
        await this.sendEmailOtp({
            email,
            subject: enum_1.EmailSubjectEnum.COMFIRM_EMAIL
        });
        return;
    }
    async login({ email, password }, issuer) {
        const account = await this.UserRepository.findOne({
            filter: {
                email,
                PROVIDER: enum_1.ProviderENUM.SYSTEM,
                confirmEmail: { $exists: true }
            },
            options: { lean: true }
        });
        if (!account) {
            throw new excption_1.NotFoundException("invalid email", {
                cause: { status: 404 }
            });
        }
        const match = await (0, security_1.compare)(password, account.password);
        if (!match) {
            throw new excption_1.ConflictException("invalid password", {
                cause: { status: 404 }
            });
        }
        return this.tokenService.createLoginCredentials({
            user: account,
            issuer
        });
    }
    ;
}
exports.AuthenticationService = AuthenticationService;
exports.default = new AuthenticationService();
