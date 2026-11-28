import multer, { memoryStorage } from "multer"
import { randomUUID } from 'node:crypto';
import { resolve } from "node:path";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises"
import { fileTypeFromBuffer } from "file-type"
import { BadRequestException } from "../../excption";
import { Request } from "express";
import "multer"

export const fileValidation = {
    image: ["image/png", "image/jpg", "image/jpeg", "image/gif"],
    files: ["application/pdf", "application/json"]
}


export const localFileUpload = ({ maxFileSize = 5 }: { maxFileSize?: number }) => {
    const storage = multer.memoryStorage()
    return multer({ storage, limits: { fileSize: maxFileSize * 1024 * 1024 } })
}

export const processFile = async ({ customPath = "general", file, validation }: { customPath?: string, file: Express.Multer.File, validation: string[] }) => {

    const result = await fileTypeFromBuffer(file.buffer);
    console.log({ result });
    if (!result || !validation.includes(result.mime)) {
        throw new BadRequestException("invalid file format")
    }
    await mkdir(resolve(`./assets/${customPath}`), { recursive: true })
    const uniqueFileName = `assets/${customPath}/${randomUUID()}.${result.ext}`
    await writeFile(resolve(`./${uniqueFileName}`), file.buffer)
if (file.path) {
    await unlink(file.path)
    
}

    file.path = uniqueFileName
    return file

}
export const processFiles = async ({ customPath = "general", files, validation }: { customPath?: string, files: Express.Multer.File[], validation: string[] }) => {
    const assets = []
    for (const file of files) {
        const asset = await processFile({ customPath, file, validation });
        assets.push(asset)
    }

    return assets

}

export const processFields = async ({ customPath = "general", fields, validation }: { customPath?: string, fields: Record<string, Express.Multer.File[]>, validation: string[] }) => {
    const assets = []
    for (const field of Object.keys(fields)) {
        const files = await processFiles({ files: fields[field] as Express.Multer.File[], validation, customPath })
        assets.push({ field, files })
    }

    return assets
}


export const processMulterUpload = async ({
    req,
    customPath = "general",
    isRequired = true,
    validation = [],
}: {
    req: Request;
    isRequired?: boolean;
    customPath?: string;
    validation?: string[];
}) => {
    if (
        isRequired &&
        !req.file &&
        !(Array.isArray(req.files) && req.files.length) &&
        !(typeof req.files === "object" && Object.keys(req.files ?? {}).length)
    ) {
        throw new BadRequestException("File is required");
    }

    if (req.file) {
        return await processFile({ file: req.file, validation, customPath });
    } else if (Array.isArray(req.files) && req.files.length) {
        return await processFiles({ files: req.files, validation, customPath });
    } else if (typeof req.files === "object" && Object.keys(req.files ?? {}).length) {
        return await processFields({
            fields: req.files as Record<string, Express.Multer.File[]>,
            validation,
            customPath,
        });
    }

    return null;
};










