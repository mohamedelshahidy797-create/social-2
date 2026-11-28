import { NextFunction, Request, Response } from "express";
import { TokenTypeEnum } from "../common/enum/security.enum.js";
import { tokenService } from "../common/service/token.service.js";
import { BadRequestException, ForbiddenException, UnAuthorizedException } from "../common/excption/domain.exception.js";
import { RoleENUM } from "../common/enum/user.enum.js";


export const bearerAuth = async ({ req, tokenType = TokenTypeEnum.ACCESS }: { req: Request, tokenType: TokenTypeEnum }) => {
    const [key, credential] = (req.headers['authorization']?.split(" ") || []) as [string, string]
    const { user, payload } = await tokenService.decodeToken({ authorization: credential, tokenType })
    req.user = user;
    req.payload = payload;
}


export const authentication = (tokenType = TokenTypeEnum.ACCESS) => {
    return async (req: Request, res: Response, next: NextFunction) => {

        const { authorization } = req.headers;
        // console.log({ authorization });

        if (!authorization) {
            throw new UnAuthorizedException("Unauthorized Account")
        }
        const [key, credential] = authorization.split(" ") || [];
        // console.log({ key, credential });

        switch (key) {
            case "Bearer":
                await bearerAuth({ req, tokenType })
                break;
            case "Basic":
                const [email, password] = Buffer.from(credential as string, 'base64').toString()?.split(":") as [string, string];
                // console.log({ email, password });
                req.user = await tokenService.basicAuth({ email, password }) as any

                break

            default:
                throw new BadRequestException("Invalid authentication approach")
                break;
        }
        next()
    }
}

export const authorization = (accessRole: RoleENUM) => {
    return async (req: Request, res: Response, next: NextFunction) => {

        if (req.user.role < accessRole) {
            throw new ForbiddenException("Not allowed")
        }
        next()

    }
}