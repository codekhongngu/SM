"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Ownership = exports.OWNERSHIP_KEY = void 0;
const common_1 = require("@nestjs/common");
exports.OWNERSHIP_KEY = 'ownership';
const Ownership = (resource) => (0, common_1.SetMetadata)(exports.OWNERSHIP_KEY, resource);
exports.Ownership = Ownership;
//# sourceMappingURL=ownership.decorator.js.map