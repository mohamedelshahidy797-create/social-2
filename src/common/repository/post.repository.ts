import { DatebaseRepository } from "./base.repository";
import { IPost } from "../interface";
import { postModel } from "../../DB/model";


export  class PostRepository extends DatebaseRepository<IPost> {
    constructor() {

      super(postModel)

    }


}
