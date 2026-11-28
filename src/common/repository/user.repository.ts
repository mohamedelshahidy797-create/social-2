import { AnyKeys, CreateOptions, HydratedDocument, Model } from "mongoose";
import { DatebaseRepository } from "./base.repository";
import { IUser } from "../interface";
import { userModel } from "../../DB/model";


export  class UserRepository extends DatebaseRepository<IUser> {
    constructor() {
        
      super(userModel)

    }


}