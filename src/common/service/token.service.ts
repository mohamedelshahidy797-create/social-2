
import mongoose from "mongoose"
import { UserRepository } from "../repository"
import { cacheService, CacheService } from "./cache.service"
import jwt, { JwtPayload, Secret, SignOptions } from 'jsonwebtoken'
import { ACCESS_ADMIN_TOKEN_SIGNATURE, ACCESS_TOKEN_EXPIRES_IN, ACCESS_USER_TOKEN_SIGNATURE, REFRESH_ADMIN_TOKEN_SIGNATURE, REFRESH_TOKEN_EXPIRES_IN, REFRESH_USER_TOKEN_SIGNATURE } from "../../config"
import { RoleENUM, TokenTypeEnum } from "../enum"
import { BadRequestException, NotFoundException, UnAuthorizedException } from "../excption"
import { toObjectId } from "../utils"
import { HUser } from "../../DB/model"
import { randomUUID } from "node:crypto"
import { compare } from "bcrypt"


type UserIdType = mongoose.Types.ObjectId | string

export type JwtPayloadType = JwtPayload & {
    sub: string;
    audience: number[];
    jti: string;
    iat:number
}

export class TokenService {

    private readonly userRepository: UserRepository
    private readonly cacheService: CacheService
    constructor() {
        this.cacheService = cacheService
        this.userRepository = new UserRepository()
    }
    userBaseKey({ userId }: { userId: UserIdType }): string {
        return `User::${userId.toString()}`
    }
    userBaseRevokeTokenKey({ userId }: { userId: UserIdType }): string {
        return `${this.userBaseKey({ userId })}::Revoke_Token`
    }

    userRevokeTokenKey({ userId, jti }: { userId: UserIdType, jti: string }):string{
        return `${this.userBaseRevokeTokenKey({ userId })}::${jti}`
    }


    async createToken({
        payload,
        options,
        secret = ACCESS_USER_TOKEN_SIGNATURE
    }: {
        payload: string | Buffer | object,
        secret: Secret,
        options?: SignOptions,
    }): Promise<string> {

        return jwt.sign(payload, secret, options)
    }


async verifyToken({
        token,
        secret = ACCESS_USER_TOKEN_SIGNATURE
    }: {
        token: string,
        secret: Secret,
    }): Promise<JwtPayloadType> {

        return jwt.verify(token, secret) as JwtPayloadType
    }

    async getTokenSignatures({
        role = RoleENUM.USER
    }: {
        role: RoleENUM
    }): Promise<{ accessSignature: string, refreshSignature: string }> {
        let signatures: { accessSignature: string, refreshSignature: string };
        switch (role) {
            case RoleENUM.ADMIN:
                signatures = { accessSignature: ACCESS_ADMIN_TOKEN_SIGNATURE, refreshSignature: REFRESH_ADMIN_TOKEN_SIGNATURE }
                break;

            default:
                signatures = { accessSignature: ACCESS_USER_TOKEN_SIGNATURE, refreshSignature: REFRESH_USER_TOKEN_SIGNATURE }

                break;
        }

        return signatures
    }
    async getSignature({
        tokenType = TokenTypeEnum.ACCESS,
        role = RoleENUM.USER
    }: {
        tokenType: TokenTypeEnum,
        role?: RoleENUM
    }): Promise<string> {
        const { accessSignature, refreshSignature } = await this.getTokenSignatures({ role })

        return tokenType == TokenTypeEnum.ACCESS ? accessSignature : refreshSignature
    }

async decodeToken({
        authorization,
        tokenType = TokenTypeEnum.ACCESS
    }: {
        authorization: string,
        tokenType?: TokenTypeEnum
    }):Promise<{user:HUser , payload:JwtPayloadType}> {
        const decoded = jwt.decode(authorization) as JwtPayloadType

        // console.log({ authorization, decoded });

        const payload = await this.verifyToken({
            token: authorization,
            secret: await this.getSignature({ tokenType, role: decoded.aud?.[0] as unknown as RoleENUM })
        })
        if (!payload?.sub) {
            throw new BadRequestException("Missing token payload")
        }

        if (await this.cacheService.exist({ key: this.userRevokeTokenKey({ userId: payload.sub, jti: payload.jti }) })) {
            throw new UnAuthorizedException("Expired login credentials")

        }
        const user = await this.userRepository.findById({
            id: toObjectId(payload.sub),
        })
        if (!user) {
            throw new NotFoundException("Invalid user account")
        }
        // console.log({ change: user.changeCredentialsTime?.getTime(), iat: payload.iat * 1000 });

    if ((user.changeCredentialsTime ? new Date(user.changeCredentialsTime).getTime() : 0) > payload.iat * 1000) {
            throw new UnAuthorizedException("Expired login credentials")

        }
        return { user: user as HUser, payload }
    }
    async createLoginCredentials({ user, issuer }: { user: HUser, issuer: string }):Promise< { access_token:string, refresh_token:string }> {
        const { accessSignature, refreshSignature } = await this.getTokenSignatures({ role: user.role })
        const jwtid = randomUUID()
        const access_token = await this.createToken({
            payload: {},
            secret: accessSignature,
            options: {
                subject: user.id,
                issuer,
                audience: [user.role as unknown as string],
                expiresIn: ACCESS_TOKEN_EXPIRES_IN,
                jwtid
            }
        })
        const refresh_token = await this.createToken({
            payload: {},
            secret: refreshSignature,
            options: {
                subject: user.id,
                issuer,
                audience: [user.role as unknown as string],
                expiresIn: REFRESH_TOKEN_EXPIRES_IN,
                jwtid
            }
        })
        return { access_token, refresh_token }
    }
    async createRevokeToken({ payload }: { payload: JwtPayloadType }) {
        const consumedTime = (Math.ceil(Date.now() / 1000) - payload.iat)
        const refreshExpiresIn = payload.iat + REFRESH_TOKEN_EXPIRES_IN
        const ttl = refreshExpiresIn - consumedTime
        // console.log({ payload, consumedTime, refreshExpiresIn, ttl });
        await this.cacheService.set({ key: this.userRevokeTokenKey({ userId: payload.sub, jti: payload.jti }), value: payload.jti, ttl })
        return;
    }
    async basicAuth({ email, password }: { email: string, password: string }) {
        const account = await this.userRepository.findOne({ filter: { email } })
        if (!account) throw new NotFoundException("Invalid login data", { extra: "kll" })


        const match = await compare(password, account.password)


        if (!match) throw new NotFoundException("Invalid login data", { extra: "kll" })

        return account
    }
}

export const tokenService = new TokenService()
