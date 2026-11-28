"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.commentService = exports.CommentService = void 0;
const excption_1 = require("../../common/excption");
const repository_1 = require("../../common/repository");
const utils_1 = require("../../common/utils");
class CommentService {
    commentRepository;
    postRepository;
    constructor() {
        this.commentRepository = new repository_1.CommentRepository();
        this.postRepository = new repository_1.PostRepository();
    }
    async createComment({ postId }, { content }, user) {
        const post = await this.postRepository.findById({ id: (0, utils_1.toObjectId)(postId) });
        if (!post) {
            throw new excption_1.NotFoundException("Post not found");
        }
        return await this.commentRepository.createOne({
            data: { content, postId: (0, utils_1.toObjectId)(postId), userId: user._id }
        });
    }
    async getPostComments({ postId }) {
        const post = await this.postRepository.findById({ id: (0, utils_1.toObjectId)(postId) });
        if (!post) {
            throw new excption_1.NotFoundException("Post not found");
        }
        return await this.commentRepository.find({
            filter: { postId: (0, utils_1.toObjectId)(postId) }
        });
    }
    async getComment({ commentId }) {
        const comment = await this.commentRepository.findById({ id: (0, utils_1.toObjectId)(commentId) });
        if (!comment) {
            throw new excption_1.NotFoundException("Comment not found");
        }
        return comment;
    }
    async updateComment({ commentId }, { content }, user) {
        const comment = await this.getComment({ commentId });
        if (comment.userId.toString() !== user._id.toString()) {
            throw new excption_1.ForbiddenException("Only the comment owner can update this comment");
        }
        return await this.commentRepository.findByIdAndUpdate({
            id: (0, utils_1.toObjectId)(commentId),
            update: { content }
        });
    }
    async deleteComment({ commentId }, user) {
        const comment = await this.getComment({ commentId });
        const post = await this.postRepository.findById({ id: comment.postId });
        const isCommentOwner = comment.userId.toString() === user._id.toString();
        const isPostOwner = post?.userId.toString() === user._id.toString();
        if (!isCommentOwner && !isPostOwner) {
            throw new excption_1.ForbiddenException("Only the comment owner or the post owner can delete this comment");
        }
        await this.commentRepository.findByIdAndDelete({ id: (0, utils_1.toObjectId)(commentId) });
        return;
    }
}
exports.CommentService = CommentService;
exports.commentService = new CommentService();
