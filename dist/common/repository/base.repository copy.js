"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatebaseRepository = void 0;
class DatebaseRepository {
    model;
    constructor(model) {
        this.model = model;
    }
    async create({ data, options }) {
        return await this.model.create(data);
    }
}
exports.DatebaseRepository = DatebaseRepository;
