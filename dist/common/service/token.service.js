"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.tokenService = exports.TokenService = void 0;
const repository_1 = require("../repository");
const cache_service_1 = require("./cache.service");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = require("../../config");
const enum_1 = require("../enum");
const excption_1 = require("../excption");
const utils_1 = require("../utils");
const node_crypto_1 = require("node:crypto");
const bcrypt_1 = require("bcrypt");
class TokenService {
    userRepository;
    cacheService;
    constructor() {
        this.cacheService = cache_service_1.cacheService;
        this.userRepository = new repository_1.UserRepository();
    }
    userBaseKey({ userId }) {
        return `User::${userId.toString()}`;
    }
    userBaseRevokeTokenKey({ userId }) {
        return `${this.userBaseKey({ userId })}::Revoke_Token`;
    }
    userRevokeTokenKey({ userId, jti }) {
        return `${this.userBaseRevokeTokenKey({ userId })}::${jti}`;
    }
    async createToken({ payload, options, secret = config_1.ACCESS_USER_TOKEN_SIGNATURE }) {
        return jsonwebtoken_1.default.sign(payload, secret, options);
    }
    async verifyToken({ token, secret = config_1.ACCESS_USER_TOKEN_SIGNATURE }) {
        return jsonwebtoken_1.default.verify(token, secret);
    }
    async getTokenSignatures({ role = enum_1.RoleENUM.USER }) {
        let signatures;
        switch (role) {
            case enum_1.RoleENUM.ADMIN:
                signatures = { accessSignature: config_1.ACCESS_ADMIN_TOKEN_SIGNATURE, refreshSignature: config_1.REFRESH_ADMIN_TOKEN_SIGNATURE };
                break;
            default:
                signatures = { accessSignature: config_1.ACCESS_USER_TOKEN_SIGNATURE, refreshSignature: config_1.REFRESH_USER_TOKEN_SIGNATURE };
                break;
        }
        return signatures;
    }
    async getSignature({ tokenType = enum_1.TokenTypeEnum.ACCESS, role = enum_1.RoleENUM.USER }) {
        const { accessSignature, refreshSignature } = await this.getTokenSignatures({ role });
        return tokenType == enum_1.TokenTypeEnum.ACCESS ? accessSignature : refreshSignature;
    }
    async decodeToken({ authorization, tokenType = enum_1.TokenTypeEnum.ACCESS }) {
        const decoded = jsonwebtoken_1.default.decode(authorization);
        const payload = await this.verifyToken({
            token: authorization,
            secret: await this.getSignature({ tokenType, role: decoded.aud?.[0] })
        });
        if (!payload?.sub) {
            throw new excption_1.BadRequestException("Missing token payload");
        }
        if (await this.cacheService.exist({ key: this.userRevokeTokenKey({ userId: payload.sub, jti: payload.jti }) })) {
            throw new excption_1.UnAuthorizedException("Expired login credentials");
        }
        const user = await this.userRepository.findById({
            id: (0, utils_1.toObjectId)(payload.sub),
        });
        if (!user) {
            throw new excption_1.NotFoundException("Invalid user account");
        }
        if ((user.changeCredentialsTime ? new Date(user.changeCredentialsTime).getTime() : 0) > payload.iat * 1000) {
            throw new excption_1.UnAuthorizedException("Expired login credentials");
        }
        return { user: user, payload };
    }
    async createLoginCredentials({ user, issuer }) {
        const { accessSignature, refreshSignature } = await this.getTokenSignatures({ role: user.role });
        const jwtid = (0, node_crypto_1.randomUUID)();
        const access_token = await this.createToken({
            payload: {},
            secret: accessSignature,
            options: {
                subject: user.id,
                issuer,
                audience: [user.role],
                expiresIn: config_1.ACCESS_TOKEN_EXPIRES_IN,
                jwtid
            }
        });
        const refresh_token = await this.createToken({
            payload: {},
            secret: refreshSignature,
            options: {
                subject: user.id,
                issuer,
                audience: [user.role],
                expiresIn: config_1.REFRESH_TOKEN_EXPIRES_IN,
                jwtid
            }
        });
        return { access_token, refresh_token };
    }
    async createRevokeToken({ payload }) {
        const consumedTime = (Math.ceil(Date.now() / 1000) - payload.iat);
        const refreshExpiresIn = payload.iat + config_1.REFRESH_TOKEN_EXPIRES_IN;
        const ttl = refreshExpiresIn - consumedTime;
        await this.cacheService.set({ key: this.userRevokeTokenKey({ userId: payload.sub, jti: payload.jti }), value: payload.jti, ttl });
        return;
    }
    async basicAuth({ email, password }) {
        const account = await this.userRepository.findOne({ filter: { email } });
        if (!account)
            throw new excption_1.NotFoundException("Invalid login data", { extra: "kll" });
        const match = await (0, bcrypt_1.compare)(password, account.password);
        if (!match)
            throw new excption_1.NotFoundException("Invalid login data", { extra: "kll" });
        return account;
    }
}
exports.TokenService = TokenService;
exports.tokenService = new TokenService();
