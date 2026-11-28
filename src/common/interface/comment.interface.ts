import mongoose from "mongoose"

export interface IComment {
    content:string;
    postId:mongoose.Types.ObjectId;
    userId:mongoose.Types.ObjectId;
    createdAt?:string;
    updatedAt?:string;
}
