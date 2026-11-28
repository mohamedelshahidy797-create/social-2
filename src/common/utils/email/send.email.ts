import nodemailer from "nodemailer";
import { EmailSubjectEnum } from "../../enum/email.enum.js";
import { APP_EMAIL, APP_PASSWORD, APPLICATION_NAME } from "../../../config.js";

export const userEmailTrialsKey = ({
    email,
    subject
}: {
    email: string,
    subject: EmailSubjectEnum
}): string => {
    return `${userEmailKey({ email, subject })}::Trials`
}

export const userEmailKey = ({
    email,
    subject
}: {
    email: string,
    subject: EmailSubjectEnum
}): string => {
    return `user::${email}::${subject}::OTP`
}

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: APP_EMAIL,
        pass: APP_PASSWORD,
    },
});

export const sendEmail = async ({
    cc,
    bcc,
    to,
    subject,
    text,
    html,
    attachments = []
}: {
    cc?: string[],
    bcc?: string[],
    to?: string[],
    subject?: string,
    text?: string,
    html?: string,
    attachments?: any[]
}) => {
    try {
        const info = await transporter.sendMail({
            from: `"${APPLICATION_NAME}" <${APP_EMAIL}>`,
            cc,
            bcc,
            to,
            subject,
            text,
            html,
            attachments
        });

        console.log("SMTP accepted recipients:", info.accepted);
        console.log("SMTP rejected recipients:", info.rejected);
        console.log("SMTP response:", info.response);

        const recipients = to ?? [];
        const accepted = (info.accepted || []).map(address => address.toLowerCase());

        if (recipients.some(address => !accepted.includes(address.toLowerCase()))) {
            throw new Error("Email recipient was not accepted by the SMTP server");
        }

    } catch (err) {
        console.error("Error while sending mail:", err);
        throw err;
    }
};