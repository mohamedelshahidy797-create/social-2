"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userService = exports.UserService = void 0;
const enum_1 = require("../../common/enum");
const excption_1 = require("../../common/excption");
const repository_1 = require("../../common/repository");
const service_1 = require("../../common/service");
const config_1 = require("../../config");
const token_service_1 = require("./../../common/service/token.service");
class UserService {
    tokenService;
    userRepository;
    cacheService;
    constructor() {
        this.tokenService = token_service_1.tokenService;
        this.cacheService = service_1.cacheService;
        this.userRepository = new repository_1.UserRepository();
    }
    async rotateToken(payload, user, issuer) {
        const expireAccessAt = (payload.iat + config_1.ACCESS_TOKEN_EXPIRES_IN) * 1000;
        const currentTime = Date.now() + (5 * 60000);
        if (currentTime < expireAccessAt) {
            throw new excption_1.ConflictException("Sorry we cannot create new login credentials while current credentials still within valid time range");
        }
        const data = await this.tokenService.createLoginCredentials({ user, issuer });
        await this.tokenService.createRevokeToken({ payload });
        return data;
    }
    async logout(payload, user, { action = enum_1.LogoutEnum.DEVICE }) {
        switch (action) {
            case enum_1.LogoutEnum.ALL:
                user.changeCredentialsTime = new Date().toISOString();
                await user.save();
                const keys = await this.cacheService.keys({ prefix: this.tokenService.userBaseRevokeTokenKey({ userId: payload.sub }) });
                if (keys.length) {
                    await this.cacheService.del({ key: keys });
                }
                break;
            default:
                await this.tokenService.createRevokeToken({ payload });
                break;
        }
        return;
    }
}
exports.UserService = UserService;
exports.userService = new UserService();
