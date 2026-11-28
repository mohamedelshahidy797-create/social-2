"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmail = exports.userEmailKey = exports.userEmailTrialsKey = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const config_js_1 = require("../../../config.js");
const userEmailTrialsKey = ({ email, subject }) => {
    return `${(0, exports.userEmailKey)({ email, subject })}::Trials`;
};
exports.userEmailTrialsKey = userEmailTrialsKey;
const userEmailKey = ({ email, subject }) => {
    return `user::${email}::${subject}::OTP`;
};
exports.userEmailKey = userEmailKey;
const transporter = nodemailer_1.default.createTransport({
    service: "gmail",
    auth: {
        user: config_js_1.APP_EMAIL,
        pass: config_js_1.APP_PASSWORD,
    },
});
const sendEmail = async ({ cc, bcc, to, subject, text, html, attachments = [] }) => {
    try {
        const info = await transporter.sendMail({
            from: `"${config_js_1.APPLICATION_NAME}" <${config_js_1.APP_EMAIL}>`,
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
    }
    catch (err) {
        console.error("Error while sending mail:", err);
        throw err;
    }
};
exports.sendEmail = sendEmail;
