import { LogoutEnum } from "../../common/enum";
import { ConflictException } from "../../common/excption";
import { UserRepository } from "../../common/repository";
import { cacheService, CacheService, JwtPayloadType } from "../../common/service";
import { ACCESS_TOKEN_EXPIRES_IN } from "../../config";
import { HUser } from "../../DB/model";
import { TokenService, tokenService } from './../../common/service/token.service';



export class UserService {


    private readonly tokenService: TokenService   
    private readonly userRepository: UserRepository   
    private readonly cacheService: CacheService   
    constructor() {
        this.tokenService = tokenService
        this.cacheService = cacheService
        this.userRepository = new UserRepository()

    }
    async rotateToken  (payload:JwtPayloadType, user:HUser, issuer:string)  {
    const expireAccessAt = (payload.iat + ACCESS_TOKEN_EXPIRES_IN) * 1000;
    const currentTime = Date.now() + (5 * 60000)
    if (currentTime < expireAccessAt) {
        throw new ConflictException("Sorry we cannot create new login credentials while current credentials still within valid time range")
    }
    const data = await this.tokenService.createLoginCredentials({ user, issuer })
    await this.tokenService.createRevokeToken({ payload });
    return data
}

 async logout  (payload:JwtPayloadType, user:HUser, { action = LogoutEnum.DEVICE }:{action:LogoutEnum})  {

    switch (action) {
        case LogoutEnum.ALL:
            user.changeCredentialsTime = new Date().toISOString();
            await user.save()
            const keys = await this.cacheService.keys({ prefix: this.tokenService.userBaseRevokeTokenKey({ userId: payload.sub }) })
            if (keys.length) {
                await this.cacheService.del({ key: keys as any })
            }
            break;
        default:
            await this.tokenService.createRevokeToken({ payload })
            break;
    }
    return

}
}

export const userService = new UserService()