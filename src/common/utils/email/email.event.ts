import {EventEmitter} from 'node:events'
import { sendEmail } from './send.email';
import { verifyEmailTemplate } from './email.templates';
import { EmailSubjectEnum } from '../../enum/email.enum';


export const emailEvent  = new EventEmitter();

emailEvent.on("sendEmail" ,async({
    recipients ,
     subject=EmailSubjectEnum.COMFIRM_EMAIL ,
      data
    }:{
        subject?:EmailSubjectEnum,
        recipients:{to:string[] , cc?:string[] , bcc?:string[]},
        data:any
    })=>{
await sendEmail({
    ...recipients,
    subject,
    html:verifyEmailTemplate({code:data.code ,subject , title:data.title ?? subject})
})
})
