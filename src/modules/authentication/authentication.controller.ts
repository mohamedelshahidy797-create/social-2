import { NextFunction, Request, Response, Router } from "express";
import { responseFormatter, validation } from "../../middleware";
import * as validators from './authentication.validator'
import { IResponse } from "../../common/interface";
import authenticationService from "./authentication.service";
import { getIssuer } from "../../common/utils";
import { ILoginResponse } from "./entities/authnetication.entities";

const router = Router({strict:true , caseSensitive:true})





router.post("/login"  , validation(validators.login) , responseFormatter(
    async(req:Request, res:Response  , next:NextFunction):Promise<IResponse<ILoginResponse>>=>{

    const data =  await authenticationService.login(req.validate.body , getIssuer(req))
    return    { data , status:201}
}
))



router.post("/signup"  , validation(validators.signup) , responseFormatter(
    async(req:Request, res:Response  , next:NextFunction):Promise<IResponse<void>>=>{

    const data =  await authenticationService.signup(req.validate.body)
    return    { data , status:201}
}
))



router.post("/signup-with-gmail"   , responseFormatter(
    async(req:Request, res:Response  , next:NextFunction):Promise<IResponse<ILoginResponse>>=>{

    const {data , status} =  await authenticationService.signupWithGmail(req.body , getIssuer(req))
    return    { data , status}
}
))





router.patch("/confirm-email", validation(validators.confirmEmail), 

responseFormatter(
    async (req:Request, res:Response  , next:NextFunction) => {
     await authenticationService.confirmEmail(req.validate.body)
     return { status: 200 }
}
)
)

router.patch("/resend-confirm-email", validation(validators.resendConfirmEmail), 

responseFormatter(
    async (req:Request, res:Response  , next:NextFunction) => {
   await  authenticationService.resendConfirmEmail(req.validate.body)
   return { status: 200 }
}
)
)




export default router



