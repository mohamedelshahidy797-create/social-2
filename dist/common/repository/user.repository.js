"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRepository = void 0;
const base_repository_1 = require("./base.repository");
const model_1 = require("../../DB/model");
class UserRepository extends base_repository_1.DatebaseRepository {
    constructor() {
        super(model_1.userModel);
    }
}
exports.UserRepository = UserRepository;
