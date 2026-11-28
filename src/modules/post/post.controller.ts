import { NextFunction, Request, Response, Router } from "express";
import { authentication, responseFormatter, validation } from "../../middleware";
import { postService } from "./post.service";
import * as validators from './post.validation'
const router = Router({ caseSensitive: true, strict: true });

router.post("/", authentication(), validation(validators.createPost), responseFormatter(
    async (req: Request, res: Response, next: NextFunction) => {

        const data = await postService.createPost(req.validate.body, req.user)
        return { data, status: 201 }
    }
))

router.get("/", authentication(), responseFormatter(
    async (req: Request, res: Response, next: NextFunction) => {

        const data = await postService.getPosts(req.user)
        return { data }
    }
))

router.get("/:postId", authentication(), validation(validators.getPost), responseFormatter(
    async (req: Request, res: Response, next: NextFunction) => {

        const data = await postService.getPost(req.validate.params)
        return { data }
    }
))

router.patch("/:postId", authentication(), validation(validators.updatePost), responseFormatter(
    async (req: Request, res: Response, next: NextFunction) => {

        const data = await postService.updatePost(req.validate.params, req.validate.body, req.user)
        return { data }
    }
))

router.delete("/:postId", authentication(), validation(validators.deletePost), responseFormatter(
    async (req: Request, res: Response, next: NextFunction) => {

        await postService.deletePost(req.validate.params, req.user)
        return { status: 200 }
    }
))
export default router
