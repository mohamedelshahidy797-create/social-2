"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userModel = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const index_js_1 = require("./../../common/enum/index.js");
const userSchema = new mongoose_1.default.Schema({
    firstName: {
        type: String,
        required: true,
        minleght: 2,
        maxlegth: 25
    },
    lastName: {
        type: String,
        required: true,
        minleght: 2,
        maxlegth: 25
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: function () {
            return this.PROVIDER === index_js_1.ProviderENUM.SYSTEM;
        },
    },
    DOB: Date,
    confirmEmail: Date,
    gender: {
        type: Number,
        enum: index_js_1.GendereNUM,
        default: index_js_1.GendereNUM.MALE
    },
    role: {
        type: Number,
        enum: index_js_1.RoleENUM,
        default: index_js_1.RoleENUM.USER
    },
    PROVIDER: {
        type: Number,
        enum: index_js_1.ProviderENUM,
        default: index_js_1.ProviderENUM.SYSTEM
    },
    phone: String,
    image: String,
    coverImage: [String],
}, {
    collection: "SARAHA_APP_USERS",
    timestamps: true,
    strict: true,
    strictQuery: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    autoIndex: true
});
userSchema.virtual("username").set(function (value) {
    const parts = value?.split(" ") || [];
    const firstName = parts[0] || "Unknown";
    const lastName = parts.slice(1).join(" ") || "User";
    this.set({ firstName, lastName });
});
userSchema.virtual("username").get(function (value) {
    return this.firstName + " " + this.lastName;
});
userSchema.pre('save', function () {
    console.log("Pre_ONE");
});
userSchema.pre('save', function () {
    console.log("Pre_TWO");
});
exports.userModel = mongoose_1.default.model("User", userSchema);
