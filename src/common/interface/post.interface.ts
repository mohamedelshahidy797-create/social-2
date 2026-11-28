import mongoose from "mongoose"

export interface IPost {
    content:string;
    userId:mongoose.Types.ObjectId;
    createdAt?:string;
    updatedAt?:string;
}
