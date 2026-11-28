import { NextFunction, Request, Response, Router } from "express";
import { authentication, responseFormatter, validation } from "../../middleware";
import { commentService } from "./comment.service";
import * as validators from './comment.validation'
const router = Router({ caseSensitive: true, strict: true });

router.post("/post/:postId", authentication(), validation(validators.createComment), responseFormatter(
    async (req: Request, res: Response, next: NextFunction) => {

        const data = await commentService.createComment(req.validate.params, req.validate.body, req.user)
        return { data, status: 201 }
    }
))

router.get("/post/:postId", authentication(), validation(validators.getPostComments), responseFormatter(
    async (req: Request, res: Response, next: NextFunction) => {

        const data = await commentService.getPostComments(req.validate.params)
        return { data }
    }
))

router.get("/:commentId", authentication(), validation(validators.getComment), responseFormatter(
    async (req: Request, res: Response, next: NextFunction) => {

        const data = await commentService.getComment(req.validate.params)
        return { data }
    }
))

router.patch("/:commentId", authentication(), validation(validators.updateComment), responseFormatter(
    async (req: Request, res: Response, next: NextFunction) => {

        const data = await commentService.updateComment(req.validate.params, req.validate.body, req.user)
        return { data }
    }
))

router.delete("/:commentId", authentication(), validation(validators.deleteComment), responseFormatter(
    async (req: Request, res: Response, next: NextFunction) => {

        await commentService.deleteComment(req.validate.params, req.user)
        return { status: 200 }
    }
))
export default router
