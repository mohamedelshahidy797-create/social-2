import mongoose from "mongoose";
import { z } from "zod";
import { LanguageEnum } from "../enum";


const matchFields = ({ original, copy, data, ctx, lang }: {
    original: string,
    copy: string,
    data: any,
    ctx: z.RefinementCtx,
    lang?: LanguageEnum 
}) => {
    if (data[original] != data[copy]) {
        ctx.addIssue({
            code: "custom",
            path: [copy],
            message: lang == LanguageEnum.AR
                ? `يتعذر تطابق كلا من ${original} , ${copy}`
                : `Fail to match between ${original} , ${copy}`
        })
    }
}

export const generalValidationFields = {
    email: (lang:LanguageEnum) => z.string().email(),
    otp: (lang:LanguageEnum) => z.string().regex(/^\d{6}$/, { message: "invalid code" }),
    password: (lang:LanguageEnum) => z.string().regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#_$%^&*()]).{8,16}$/),
username: (lang:LanguageEnum) => z.string().min(2, { message: lang == LanguageEnum.AR ? "اسم المستخدم غير صالح" : "invalid username" }),    phone: (lang:LanguageEnum) => z.string(),
    id: (lang:LanguageEnum) => z.string().refine((data) => {return mongoose.Types.ObjectId.isValid(data)},{ message: "invalid formate" }),
    file: (lang:LanguageEnum) =>  z.strictObject({
                    fieldname: z.string(),
                    originalname: z.string(),
                    encoding: z.string(),
                    mimetype: z.string(),
                    buffer: z.instanceof(Buffer),
                    size: z.number(),
                    finalPath: z.string()
                })
}