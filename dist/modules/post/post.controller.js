"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const middleware_1 = require("../../middleware");
const post_service_1 = require("./post.service");
const validators = __importStar(require("./post.validation"));
const router = (0, express_1.Router)({ caseSensitive: true, strict: true });
router.post("/", (0, middleware_1.authentication)(), (0, middleware_1.validation)(validators.createPost), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await post_service_1.postService.createPost(req.validate.body, req.user);
    return { data, status: 201 };
}));
router.get("/", (0, middleware_1.authentication)(), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await post_service_1.postService.getPosts(req.user);
    return { data };
}));
router.get("/:postId", (0, middleware_1.authentication)(), (0, middleware_1.validation)(validators.getPost), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await post_service_1.postService.getPost(req.validate.params);
    return { data };
}));
router.patch("/:postId", (0, middleware_1.authentication)(), (0, middleware_1.validation)(validators.updatePost), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await post_service_1.postService.updatePost(req.validate.params, req.validate.body, req.user);
    return { data };
}));
router.delete("/:postId", (0, middleware_1.authentication)(), (0, middleware_1.validation)(validators.deletePost), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    await post_service_1.postService.deletePost(req.validate.params, req.user);
    return { status: 200 };
}));
exports.default = router;
