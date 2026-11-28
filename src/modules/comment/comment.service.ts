import { ForbiddenException, NotFoundException } from "../../common/excption";
import { CommentRepository, PostRepository } from "../../common/repository";
import { toObjectId } from "../../common/utils";
import { HUser } from "../../DB/model";


export class CommentService {

    private readonly commentRepository: CommentRepository
    private readonly postRepository: PostRepository
    constructor() {
        this.commentRepository = new CommentRepository()
        this.postRepository = new PostRepository()
    }

    async createComment({ postId }: { postId: string }, { content }: { content: string }, user: HUser) {
        const post = await this.postRepository.findById({ id: toObjectId(postId) })
        if (!post) {
            throw new NotFoundException("Post not found")
        }
        return await this.commentRepository.createOne({
            data: { content, postId: toObjectId(postId), userId: user._id }
        })
    }

    async getPostComments({ postId }: { postId: string }) {
        const post = await this.postRepository.findById({ id: toObjectId(postId) })
        if (!post) {
            throw new NotFoundException("Post not found")
        }
        return await this.commentRepository.find({
            filter: { postId: toObjectId(postId) }
        })
    }

    async getComment({ commentId }: { commentId: string }) {
        const comment = await this.commentRepository.findById({ id: toObjectId(commentId) })
        if (!comment) {
            throw new NotFoundException("Comment not found")
        }
        return comment
    }

    async updateComment({ commentId }: { commentId: string }, { content }: { content: string }, user: HUser) {
        const comment = await this.getComment({ commentId })
        if (comment.userId.toString() !== user._id.toString()) {
            throw new ForbiddenException("Only the comment owner can update this comment")
        }
        return await this.commentRepository.findByIdAndUpdate({
            id: toObjectId(commentId),
            update: { content }
        })
    }

    async deleteComment({ commentId }: { commentId: string }, user: HUser) {
        const comment = await this.getComment({ commentId })
        const post = await this.postRepository.findById({ id: comment.postId })
        const isCommentOwner = comment.userId.toString() === user._id.toString()
        const isPostOwner = post?.userId.toString() === user._id.toString()
        if (!isCommentOwner && !isPostOwner) {
            throw new ForbiddenException("Only the comment owner or the post owner can delete this comment")
        }
        await this.commentRepository.findByIdAndDelete({ id: toObjectId(commentId) })
        return
    }
}

export const commentService = new CommentService()
