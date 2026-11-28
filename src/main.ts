import express from 'express'
import type { NextFunction, Request, Response } from 'express'
import { authenticationController, commentController, postController, userController } from './modules'
import { globalErrorHandling } from './middleware'
import { PORT } from './config'
import { bootstrapDB } from './DB/connection.db'

const app: express.Application = express()

app.use(express.json())

bootstrapDB(app , PORT)

app.all("/", (req: Request, res: Response, next: NextFunction): void => {

    res.status(200).json({ message: "Done" })
    return;
})
app.use("/auth", authenticationController)
app.use("/user", userController)
app.use("/post", postController)
app.use("/comment", commentController)

app.use(globalErrorHandling)

