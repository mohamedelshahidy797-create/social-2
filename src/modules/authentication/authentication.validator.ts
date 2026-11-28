import { z } from "zod";
import { LanguageEnum } from "../../common/enum/security.enum.js";
import { GendereNUM } from "../../common/enum/";
import { generalValidationFields } from "../../common/utils/validation.js";


const loginBodySchema = (lang:LanguageEnum) => {
    return z.strictObject({
        email: generalValidationFields.email(lang),
        password: generalValidationFields.password(lang),
    })
}


export const login = (lang:LanguageEnum) => {
    return z.object({
        body: loginBodySchema(lang),
        query: z.strictObject({
            lang: z.enum(["ar", "en"]).default("ar")
        })
    })
}


export const confirmEmail = (lang:LanguageEnum) => {
    return z.object({
        body: z.strictObject({
            email: generalValidationFields.email(lang),
            otp: generalValidationFields.otp(lang)
        })
    })
}


export const resendConfirmEmail = (lang:LanguageEnum) => {
    return z.object({
        body: z.strictObject({
            email: generalValidationFields.email(lang),
        })
    })
}


export const signup = (lang:LanguageEnum) => {
    return z.object({
        body: loginBodySchema(lang).safeExtend({
            username: generalValidationFields.username(lang),
            phone: generalValidationFields.phone(lang),
            confirmPassword: generalValidationFields.password(lang),
            gender: z.number().refine(
                (value) => value === GendereNUM.MALE || value === GendereNUM.FEMALE,
                { message: "gender must be 0 or 1" }
            )
        }).superRefine((data, ctx) => {
            if (data.password != data.confirmPassword) {
                ctx.addIssue({
                    code: "custom",
                    path: ["confirmPassword"],
                    message: "password mismatch with confirmation password"
                })
            }

            if (!data.username.includes(" ")) {
                ctx.addIssue({
                    code: "custom",
                    path: ["username"],
                    message: "username must contain 2 parts"
                })
            }
        }),

        query: z.strictObject({
            lang: z.enum(["ar", "en"]).default("ar")
        }),

        params: z.object({})
    })
}