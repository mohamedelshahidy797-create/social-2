"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.decrypt = exports.encrypt = void 0;
const node_crypto_1 = __importDefault(require("node:crypto"));
const config_js_1 = require("../../config.js");
const encrypt = async (plaintext) => {
    const iv = node_crypto_1.default.randomBytes(config_js_1.IV_LENGTH);
    const cipherIv = node_crypto_1.default.createCipheriv("aes-256-cbc", config_js_1.ENC_KEY, iv);
    let cipherText = cipherIv.update(plaintext, "utf-8", "hex");
    cipherText += cipherIv.final("hex");
    return `${iv.toString("hex")}::${cipherText}`;
};
exports.encrypt = encrypt;
const decrypt = async (cipherText) => {
    let [iv, encryptedData] = cipherText.split("::");
    iv = Buffer.from(iv, "hex");
    const deCipherIv = node_crypto_1.default.createDecipheriv("aes-256-cbc", config_js_1.ENC_KEY, iv);
    let plaintext = deCipherIv.update(encryptedData, "hex", "utf-8");
    plaintext += deCipherIv.final("utf8");
    return plaintext;
};
exports.decrypt = decrypt;
