"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProviderENUM = exports.RoleENUM = exports.GendereNUM = void 0;
var GendereNUM;
(function (GendereNUM) {
    GendereNUM[GendereNUM["MALE"] = 0] = "MALE";
    GendereNUM[GendereNUM["FEMALE"] = 1] = "FEMALE";
})(GendereNUM || (exports.GendereNUM = GendereNUM = {}));
var RoleENUM;
(function (RoleENUM) {
    RoleENUM[RoleENUM["USER"] = 0] = "USER";
    RoleENUM[RoleENUM["ADMIN"] = 1] = "ADMIN";
})(RoleENUM || (exports.RoleENUM = RoleENUM = {}));
var ProviderENUM;
(function (ProviderENUM) {
    ProviderENUM[ProviderENUM["SYSTEM"] = 0] = "SYSTEM";
    ProviderENUM[ProviderENUM["GOOGLE"] = 1] = "GOOGLE";
})(ProviderENUM || (exports.ProviderENUM = ProviderENUM = {}));
