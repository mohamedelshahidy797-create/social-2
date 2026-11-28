import { z } from "zod";
import { LanguageEnum } from "../../common/enum/security.enum.js";
import { generalValidationFields } from "../../common/utils/validation.js";


export const createComment = (lang:LanguageEnum) => {
    return z.object({
        body: z.strictObject({
            content: z.string().min(1)
        }),
        params: z.strictObject({
            postId: generalValidationFields.id(lang)
        })
    })
}


export const getPostComments = (lang:LanguageEnum) => {
    return z.object({
        params: z.strictObject({
            postId: generalValidationFields.id(lang)
        })
    })
}


export const getComment = (lang:LanguageEnum) => {
    return z.object({
        params: z.strictObject({
            commentId: generalValidationFields.id(lang)
        })
    })
}


export const updateComment = (lang:LanguageEnum) => {
    return z.object({
        body: z.strictObject({
            content: z.string().min(1)
        }),
        params: z.strictObject({
            commentId: generalValidationFields.id(lang)
        })
    })
}


export const deleteComment = (lang:LanguageEnum) => {
    return z.object({
        params: z.strictObject({
            commentId: generalValidationFields.id(lang)
        })
    })
}
