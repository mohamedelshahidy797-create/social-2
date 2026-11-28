"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.signup = exports.resendConfirmEmail = exports.confirmEmail = exports.login = void 0;
const zod_1 = require("zod");
const enum_1 = require("../../common/enum/");
const validation_js_1 = require("../../common/utils/validation.js");
const loginBodySchema = (lang) => {
    return zod_1.z.strictObject({
        email: validation_js_1.generalValidationFields.email(lang),
        password: validation_js_1.generalValidationFields.password(lang),
    });
};
const login = (lang) => {
    return zod_1.z.object({
        body: loginBodySchema(lang),
        query: zod_1.z.strictObject({
            lang: zod_1.z.enum(["ar", "en"]).default("ar")
        })
    });
};
exports.login = login;
const confirmEmail = (lang) => {
    return zod_1.z.object({
        body: zod_1.z.strictObject({
            email: validation_js_1.generalValidationFields.email(lang),
            otp: validation_js_1.generalValidationFields.otp(lang)
        })
    });
};
exports.confirmEmail = confirmEmail;
const resendConfirmEmail = (lang) => {
    return zod_1.z.object({
        body: zod_1.z.strictObject({
            email: validation_js_1.generalValidationFields.email(lang),
        })
    });
};
exports.resendConfirmEmail = resendConfirmEmail;
const signup = (lang) => {
    return zod_1.z.object({
        body: loginBodySchema(lang).safeExtend({
            username: validation_js_1.generalValidationFields.username(lang),
            phone: validation_js_1.generalValidationFields.phone(lang),
            confirmPassword: validation_js_1.generalValidationFields.password(lang),
            gender: zod_1.z.number().refine((value) => value === enum_1.GendereNUM.MALE || value === enum_1.GendereNUM.FEMALE, { message: "gender must be 0 or 1" })
        }).superRefine((data, ctx) => {
            if (data.password != data.confirmPassword) {
                ctx.addIssue({
                    code: "custom",
                    path: ["confirmPassword"],
                    message: "password mismatch with confirmation password"
                });
            }
            if (!data.username.includes(" ")) {
                ctx.addIssue({
                    code: "custom",
                    path: ["username"],
                    message: "username must contain 2 parts"
                });
            }
        }),
        query: zod_1.z.strictObject({
            lang: zod_1.z.enum(["ar", "en"]).default("ar")
        }),
        params: zod_1.z.object({})
    });
};
exports.signup = signup;
