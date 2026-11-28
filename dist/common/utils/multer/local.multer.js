"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.processMulterUpload = exports.processFields = exports.processFiles = exports.processFile = exports.localFileUpload = exports.fileValidation = void 0;
const multer_1 = __importDefault(require("multer"));
const node_crypto_1 = require("node:crypto");
const node_path_1 = require("node:path");
const promises_1 = require("node:fs/promises");
const file_type_1 = require("file-type");
const excption_1 = require("../../excption");
require("multer");
exports.fileValidation = {
    image: ["image/png", "image/jpg", "image/jpeg", "image/gif"],
    files: ["application/pdf", "application/json"]
};
const localFileUpload = ({ maxFileSize = 5 }) => {
    const storage = multer_1.default.memoryStorage();
    return (0, multer_1.default)({ storage, limits: { fileSize: maxFileSize * 1024 * 1024 } });
};
exports.localFileUpload = localFileUpload;
const processFile = async ({ customPath = "general", file, validation }) => {
    const result = await (0, file_type_1.fileTypeFromBuffer)(file.buffer);
    console.log({ result });
    if (!result || !validation.includes(result.mime)) {
        throw new excption_1.BadRequestException("invalid file format");
    }
    await (0, promises_1.mkdir)((0, node_path_1.resolve)(`./assets/${customPath}`), { recursive: true });
    const uniqueFileName = `assets/${customPath}/${(0, node_crypto_1.randomUUID)()}.${result.ext}`;
    await (0, promises_1.writeFile)((0, node_path_1.resolve)(`./${uniqueFileName}`), file.buffer);
    if (file.path) {
        await (0, promises_1.unlink)(file.path);
    }
    file.path = uniqueFileName;
    return file;
};
exports.processFile = processFile;
const processFiles = async ({ customPath = "general", files, validation }) => {
    const assets = [];
    for (const file of files) {
        const asset = await (0, exports.processFile)({ customPath, file, validation });
        assets.push(asset);
    }
    return assets;
};
exports.processFiles = processFiles;
const processFields = async ({ customPath = "general", fields, validation }) => {
    const assets = [];
    for (const field of Object.keys(fields)) {
        const files = await (0, exports.processFiles)({ files: fields[field], validation, customPath });
        assets.push({ field, files });
    }
    return assets;
};
exports.processFields = processFields;
const processMulterUpload = async ({ req, customPath = "general", isRequired = true, validation = [], }) => {
    if (isRequired &&
        !req.file &&
        !(Array.isArray(req.files) && req.files.length) &&
        !(typeof req.files === "object" && Object.keys(req.files ?? {}).length)) {
        throw new excption_1.BadRequestException("File is required");
    }
    if (req.file) {
        return await (0, exports.processFile)({ file: req.file, validation, customPath });
    }
    else if (Array.isArray(req.files) && req.files.length) {
        return await (0, exports.processFiles)({ files: req.files, validation, customPath });
    }
    else if (typeof req.files === "object" && Object.keys(req.files ?? {}).length) {
        return await (0, exports.processFields)({
            fields: req.files,
            validation,
            customPath,
        });
    }
    return null;
};
exports.processMulterUpload = processMulterUpload;
