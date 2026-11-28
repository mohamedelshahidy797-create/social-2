import { DatebaseRepository } from "./base.repository";
import { IComment } from "../interface";
import { commentModel } from "../../DB/model";


export  class CommentRepository extends DatebaseRepository<IComment> {
    constructor() {

      super(commentModel)

    }


}
