"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deletePost = exports.updatePost = exports.getPost = exports.createPost = void 0;
const zod_1 = require("zod");
const validation_js_1 = require("../../common/utils/validation.js");
const createPost = (lang) => {
    return zod_1.z.object({
        body: zod_1.z.strictObject({
            content: zod_1.z.string().min(1)
        })
    });
};
exports.createPost = createPost;
const getPost = (lang) => {
    return zod_1.z.object({
        params: zod_1.z.strictObject({
            postId: validation_js_1.generalValidationFields.id(lang)
        })
    });
};
exports.getPost = getPost;
const updatePost = (lang) => {
    return zod_1.z.object({
        body: zod_1.z.strictObject({
            content: zod_1.z.string().min(1)
        }),
        params: zod_1.z.strictObject({
            postId: validation_js_1.generalValidationFields.id(lang)
        })
    });
};
exports.updatePost = updatePost;
const deletePost = (lang) => {
    return zod_1.z.object({
        params: zod_1.z.strictObject({
            postId: validation_js_1.generalValidationFields.id(lang)
        })
    });
};
exports.deletePost = deletePost;
