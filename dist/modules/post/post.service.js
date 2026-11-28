"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postService = exports.PostService = void 0;
const excption_1 = require("../../common/excption");
const repository_1 = require("../../common/repository");
const utils_1 = require("../../common/utils");
class PostService {
    postRepository;
    constructor() {
        this.postRepository = new repository_1.PostRepository();
    }
    async createPost({ content }, user) {
        return await this.postRepository.createOne({
            data: { content, userId: user._id }
        });
    }
    async getPosts(user) {
        return await this.postRepository.find({
            filter: { userId: user._id }
        });
    }
    async getPost({ postId }) {
        const post = await this.postRepository.findById({ id: (0, utils_1.toObjectId)(postId) });
        if (!post) {
            throw new excption_1.NotFoundException("Post not found");
        }
        return post;
    }
    async updatePost({ postId }, { content }, user) {
        const post = await this.getPost({ postId });
        if (post.userId.toString() !== user._id.toString()) {
            throw new excption_1.ForbiddenException("Only the post owner can update this post");
        }
        return await this.postRepository.findByIdAndUpdate({
            id: (0, utils_1.toObjectId)(postId),
            update: { content }
        });
    }
    async deletePost({ postId }, user) {
        const post = await this.getPost({ postId });
        if (post.userId.toString() !== user._id.toString()) {
            throw new excption_1.ForbiddenException("Only the post owner can delete this post");
        }
        await this.postRepository.findByIdAndDelete({ id: (0, utils_1.toObjectId)(postId) });
        return;
    }
}
exports.PostService = PostService;
exports.postService = new PostService();
