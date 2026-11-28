import { ForbiddenException, NotFoundException } from "../../common/excption";
import { PostRepository } from "../../common/repository";
import { toObjectId } from "../../common/utils";
import { HUser } from "../../DB/model";


export class PostService {

    private readonly postRepository: PostRepository
    constructor() {
        this.postRepository = new PostRepository()
    }

    async createPost({ content }: { content: string }, user: HUser) {
        return await this.postRepository.createOne({
            data: { content, userId: user._id }
        })
    }

    async getPosts(user: HUser) {
        return await this.postRepository.find({
            filter: { userId: user._id }
        })
    }

    async getPost({ postId }: { postId: string }) {
        const post = await this.postRepository.findById({ id: toObjectId(postId) })
        if (!post) {
            throw new NotFoundException("Post not found")
        }
        return post
    }

    async updatePost({ postId }: { postId: string }, { content }: { content: string }, user: HUser) {
        const post = await this.getPost({ postId })
        if (post.userId.toString() !== user._id.toString()) {
            throw new ForbiddenException("Only the post owner can update this post")
        }
        return await this.postRepository.findByIdAndUpdate({
            id: toObjectId(postId),
            update: { content }
        })
    }

    async deletePost({ postId }: { postId: string }, user: HUser) {
        const post = await this.getPost({ postId })
        if (post.userId.toString() !== user._id.toString()) {
            throw new ForbiddenException("Only the post owner can delete this post")
        }
        await this.postRepository.findByIdAndDelete({ id: toObjectId(postId) })
        return
    }
}

export const postService = new PostService()
