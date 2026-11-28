import mongoose, { HydratedDocument } from "mongoose";
import { IComment } from "../../common/interface/comment.interface.js";

const commentSchema = new mongoose.Schema<IComment>({
    content:{
        type:String,
        required:true,
        minlength:1
    },
    postId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Post",
        required:true
    },
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    }
},
{
    collection:"SOCIAL_APP_COMMENTS",
    timestamps:true,
    strict:true,
    strictQuery:true,
    toObject:{virtuals:true},
    toJSON:{virtuals:true},
    autoIndex:true
})

export const commentModel = mongoose.model<IComment>("Comment", commentSchema);

export type HComment = HydratedDocument<IComment>
