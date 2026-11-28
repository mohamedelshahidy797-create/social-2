"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteComment = exports.updateComment = exports.getComment = exports.getPostComments = exports.createComment = void 0;
const zod_1 = require("zod");
const validation_js_1 = require("../../common/utils/validation.js");
const createComment = (lang) => {
    return zod_1.z.object({
        body: zod_1.z.strictObject({
            content: zod_1.z.string().min(1)
        }),
        params: zod_1.z.strictObject({
            postId: validation_js_1.generalValidationFields.id(lang)
        })
    });
};
exports.createComment = createComment;
const getPostComments = (lang) => {
    return zod_1.z.object({
        params: zod_1.z.strictObject({
            postId: validation_js_1.generalValidationFields.id(lang)
        })
    });
};
exports.getPostComments = getPostComments;
const getComment = (lang) => {
    return zod_1.z.object({
        params: zod_1.z.strictObject({
            commentId: validation_js_1.generalValidationFields.id(lang)
        })
    });
};
exports.getComment = getComment;
const updateComment = (lang) => {
    return zod_1.z.object({
        body: zod_1.z.strictObject({
            content: zod_1.z.string().min(1)
        }),
        params: zod_1.z.strictObject({
            commentId: validation_js_1.generalValidationFields.id(lang)
        })
    });
};
exports.updateComment = updateComment;
const deleteComment = (lang) => {
    return zod_1.z.object({
        params: zod_1.z.strictObject({
            commentId: validation_js_1.generalValidationFields.id(lang)
        })
    });
};
exports.deleteComment = deleteComment;
