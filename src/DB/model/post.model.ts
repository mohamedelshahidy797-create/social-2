import mongoose, { HydratedDocument } from "mongoose";
import { IPost } from "../../common/interface/post.interface.js";

const postSchema = new mongoose.Schema<IPost>({
    content:{
        type:String,
        required:true,
        minlength:1
    },
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    }
},
{
    collection:"SOCIAL_APP_POSTS",
    timestamps:true,
    strict:true,
    strictQuery:true,
    toObject:{virtuals:true},
    toJSON:{virtuals:true},
    autoIndex:true
})

export const postModel = mongoose.model<IPost>("Post", postSchema);

export type HPost = HydratedDocument<IPost>
