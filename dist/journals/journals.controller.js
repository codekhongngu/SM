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
exports.JournalsController = void 0;
const common_1 = require("@nestjs/common");
const ownership_decorator_1 = require("../common/decorators/ownership.decorator");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const role_enum_1 = require("../common/enums/role.enum");
const jwt_auth_guard_1 = require("../common/guards/jwt-auth.guard");
const ownership_guard_1 = require("../common/guards/ownership.guard");
const roles_guard_1 = require("../common/guards/roles.guard");
const create_journal_dto_1 = require("./dto/create-journal.dto");
const submit_awareness_dto_1 = require("./dto/submit-awareness.dto");
const submit_standards_dto_1 = require("./dto/submit-standards.dto");
const journals_service_1 = require("./journals.service");
let JournalsController = class JournalsController {
    constructor(journalsService) {
        this.journalsService = journalsService;
    }
    create(createJournalDto, req) {
        return this.journalsService.create(createJournalDto, req.user);
    }
    submitAwareness(dto, req) {
        return this.journalsService.submitAwareness(dto, req.user);
    }
    submitStandards(dto, req) {
        return this.journalsService.submitStandards(dto, req.user);
    }
    getList(req, fromDate, toDate, status) {
        return this.journalsService.getList(req.user, { fromDate, toDate, status });
    }
    findById(id) {
        return this.journalsService.findById(id);
    }
};
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.EMPLOYEE),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_journal_dto_1.CreateJournalDto, Object]),
    __metadata("design:returntype", void 0)
], JournalsController.prototype, "create", null);
__decorate([
    (0, common_1.Post)('eform-awareness'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.EMPLOYEE),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [submit_awareness_dto_1.SubmitAwarenessDto, Object]),
    __metadata("design:returntype", void 0)
], JournalsController.prototype, "submitAwareness", null);
__decorate([
    (0, common_1.Post)('eform-standards'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.EMPLOYEE),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [submit_standards_dto_1.SubmitStandardsDto, Object]),
    __metadata("design:returntype", void 0)
], JournalsController.prototype, "submitStandards", null);
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.EMPLOYEE, role_enum_1.Role.MANAGER, role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('fromDate')),
    __param(2, (0, common_1.Query)('toDate')),
    __param(3, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", void 0)
], JournalsController.prototype, "getList", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.EMPLOYEE, role_enum_1.Role.MANAGER, role_enum_1.Role.ADMIN),
    (0, ownership_decorator_1.Ownership)('journal'),
    (0, common_1.UseGuards)(ownership_guard_1.OwnershipGuard),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], JournalsController.prototype, "findById", null);
JournalsController = __decorate([
    (0, common_1.Controller)('journals'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [journals_service_1.JournalsService])
], JournalsController);
exports.JournalsController = JournalsController;
//# sourceMappingURL=journals.controller.js.map