import { z } from "zod";
import { LanguageEnum } from "../../common/enum/security.enum.js";
import { generalValidationFields } from "../../common/utils/validation.js";


export const createPost = (lang:LanguageEnum) => {
    return z.object({
        body: z.strictObject({
            content: z.string().min(1)
        })
    })
}


export const getPost = (lang:LanguageEnum) => {
    return z.object({
        params: z.strictObject({
            postId: generalValidationFields.id(lang)
        })
    })
}


export const updatePost = (lang:LanguageEnum) => {
    return z.object({
        body: z.strictObject({
            content: z.string().min(1)
        }),
        params: z.strictObject({
            postId: generalValidationFields.id(lang)
        })
    })
}


export const deletePost = (lang:LanguageEnum) => {
    return z.object({
        params: z.strictObject({
            postId: generalValidationFields.id(lang)
        })
    })
}
