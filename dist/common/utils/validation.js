"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generalValidationFields = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const zod_1 = require("zod");
const enum_1 = require("../enum");
const matchFields = ({ original, copy, data, ctx, lang }) => {
    if (data[original] != data[copy]) {
        ctx.addIssue({
            code: "custom",
            path: [copy],
            message: lang == enum_1.LanguageEnum.AR
                ? `يتعذر تطابق كلا من ${original} , ${copy}`
                : `Fail to match between ${original} , ${copy}`
        });
    }
};
exports.generalValidationFields = {
    email: (lang) => zod_1.z.string().email(),
    otp: (lang) => zod_1.z.string().regex(/^\d{6}$/, { message: "invalid code" }),
    password: (lang) => zod_1.z.string().regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#_$%^&*()]).{8,16}$/),
    username: (lang) => zod_1.z.string().min(2, { message: lang == enum_1.LanguageEnum.AR ? "اسم المستخدم غير صالح" : "invalid username" }), phone: (lang) => zod_1.z.string(),
    id: (lang) => zod_1.z.string().refine((data) => { return mongoose_1.default.Types.ObjectId.isValid(data); }, { message: "invalid formate" }),
    file: (lang) => zod_1.z.strictObject({
        fieldname: zod_1.z.string(),
        originalname: zod_1.z.string(),
        encoding: zod_1.z.string(),
        mimetype: zod_1.z.string(),
        buffer: zod_1.z.instanceof(Buffer),
        size: zod_1.z.number(),
        finalPath: zod_1.z.string()
    })
};
