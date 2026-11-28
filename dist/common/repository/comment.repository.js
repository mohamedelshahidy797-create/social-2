"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentRepository = void 0;
const base_repository_1 = require("./base.repository");
const model_1 = require("../../DB/model");
class CommentRepository extends base_repository_1.DatebaseRepository {
    constructor() {
        super(model_1.commentModel);
    }
}
exports.CommentRepository = CommentRepository;
