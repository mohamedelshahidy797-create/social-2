"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.bootstrapDB = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const node_dns_1 = __importDefault(require("node:dns"));
const config_1 = require("../config");
node_dns_1.default.setServers(["8.8.8.8", "1.1.1.1"]);
const bootstrapDB = async (app, port) => {
    try {
        await mongoose_1.default.connect(config_1.DB_URI, {
            serverSelectionTimeoutMS: 30000
        });
        console.log("DB connected successfully ❤️");
        app.listen(port, () => {
            console.log(`App is working on port ${port}`);
        });
    }
    catch (error) {
        console.log(error);
        console.log("Fail to connect to DB ❌");
    }
};
exports.bootstrapDB = bootstrapDB;
