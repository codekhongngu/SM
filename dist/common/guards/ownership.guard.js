"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OwnershipGuard = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const typeorm_1 = require("@nestjs/typeorm");
const ownership_decorator_1 = require("../decorators/ownership.decorator");
const role_enum_1 = require("../enums/role.enum");
const journal_entity_1 = require("../../journals/entities/journal.entity");
const typeorm_2 = require("typeorm");
let OwnershipGuard = class OwnershipGuard {
    constructor(reflector, journalsRepository) {
        this.reflector = reflector;
        this.journalsRepository = journalsRepository;
    }
    async canActivate(context) {
        const resource = this.reflector.getAllAndOverride(ownership_decorator_1.OWNERSHIP_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (!resource) {
            return true;
        }
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        if (user.role === role_enum_1.Role.ADMIN) {
            return true;
        }
        if (resource === 'journal') {
            const journalId = request.params.id || request.params.journalId;
            const journal = await this.journalsRepository.findOne(journalId, {
                relations: ['user'],
            });
            if (!journal) {
                throw new common_1.ForbiddenException('Nhật ký không tồn tại');
            }
            if (user.role === role_enum_1.Role.EMPLOYEE && journal.userId !== user.id) {
                throw new common_1.ForbiddenException('Không có quyền truy cập nhật ký này');
            }
            if (user.role === role_enum_1.Role.MANAGER && journal.user.unitId !== user.unitId) {
                throw new common_1.ForbiddenException('Quản lý chỉ xem được nhật ký cùng đơn vị');
            }
        }
        return true;
    }
};
OwnershipGuard = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(journal_entity_1.Journal)),
    __metadata("design:paramtypes", [core_1.Reflector,
        typeorm_2.Repository])
], OwnershipGuard);
exports.OwnershipGuard = OwnershipGuard;
//# sourceMappingURL=ownership.guard.js.map