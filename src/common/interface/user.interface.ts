import { GendereNUM, ProviderENUM, RoleENUM } from "../enum"

export interface IUser {
     firstName:string;
        lastName:string;
        email:string;
        password:string;
        DOB?:Date;
        confirmEmail?:Date;
        gender:GendereNUM;
        role:RoleENUM; 
         PROVIDER:ProviderENUM;
         username?: string;
    
        phone?:string;
        image?:string;
        coverImage?:string[];
        changeCredentialsTime?:string;
        createdAt?:string;
        updatedAt?:string;

}