import mongoose from "mongoose";
import dns from "node:dns";
import { DB_URI } from "../config";
import express from "express";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

export const bootstrapDB = async (app: express.Application, port: number) => {
    try {
        await mongoose.connect(DB_URI, {
            serverSelectionTimeoutMS: 30000
        })

        console.log("DB connected successfully ❤️");

        app.listen(port, () => {
            console.log(`App is working on port ${port}`)
        })

    } catch (error) {
        console.log(error)
        console.log("Fail to connect to DB ❌")
    }
}