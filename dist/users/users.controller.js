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
exports.UsersController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const bcrypt = require("bcrypt");
const role_enum_1 = require("../common/enums/role.enum");
const jwt_auth_guard_1 = require("../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../common/guards/roles.guard");
const change_password_dto_1 = require("./dto/change-password.dto");
const create_user_dto_1 = require("./dto/create-user.dto");
const create_unit_dto_1 = require("./dto/create-unit.dto");
const reset_user_password_dto_1 = require("./dto/reset-user-password.dto");
const update_unit_dto_1 = require("./dto/update-unit.dto");
const update_user_dto_1 = require("./dto/update-user.dto");
const update_user_role_dto_1 = require("./dto/update-user-role.dto");
const update_user_unit_dto_1 = require("./dto/update-user-unit.dto");
const users_service_1 = require("./users.service");
const XLSX = require("xlsx");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
let UsersController = class UsersController {
    constructor(usersService) {
        this.usersService = usersService;
    }
    async getList(req) {
        const users = await this.usersService.getList();
        if (req.user.role === role_enum_1.Role.ADMIN) {
            return users;
        }
        return users.filter((user) => user.unitId === req.user.unitId);
    }
    async createUser(dto) {
        var _a;
        const existing = await this.usersService.findByUsername(dto.username.trim());
        if (existing) {
            throw new common_1.BadRequestException('Username đã tồn tại');
        }
        const unit = await this.usersService.findUnitById(dto.unitId);
        if (!unit) {
            throw new common_1.BadRequestException('Không tìm thấy đơn vị');
        }
        if (!unit.isActive) {
            throw new common_1.BadRequestException('Đơn vị đang ngừng hoạt động');
        }
        const password = await bcrypt.hash(dto.password, 10);
        const user = await this.usersService.create({
            username: dto.username.trim(),
            password,
            fullName: dto.fullName.trim(),
            unitId: dto.unitId,
            role: dto.role,
            telegramChatId: ((_a = dto.telegramChatId) === null || _a === void 0 ? void 0 : _a.trim()) || undefined,
        });
        return {
            id: user.id,
            username: user.username,
            fullName: user.fullName,
            role: user.role,
            unitId: user.unitId,
        };
    }
    async updateUser(id, dto, req) {
        var _a;
        const targetUser = await this.usersService.findById(id);
        if (!targetUser) {
            throw new common_1.BadRequestException('Không tìm thấy nhân viên');
        }
        if (req.user.role === role_enum_1.Role.MANAGER) {
            if (targetUser.unitId !== req.user.unitId) {
                throw new common_1.ForbiddenException('Chỉ cấu hình nhân viên trong cùng đơn vị');
            }
            if (dto.role === role_enum_1.Role.ADMIN) {
                throw new common_1.ForbiddenException('Quản lý không được gán quyền ADMIN');
            }
            if (dto.unitId && dto.unitId !== req.user.unitId) {
                throw new common_1.ForbiddenException('Manager không được chuyển nhân viên sang đơn vị khác');
            }
        }
        if (dto.username && dto.username.trim() !== targetUser.username) {
            const existing = await this.usersService.findByUsername(dto.username.trim());
            if (existing) {
                throw new common_1.BadRequestException('Username đã tồn tại');
            }
            targetUser.username = dto.username.trim();
        }
        if (dto.unitId) {
            const unit = await this.usersService.findUnitById(dto.unitId);
            if (!unit) {
                throw new common_1.BadRequestException('Không tìm thấy đơn vị');
            }
            if (!unit.isActive) {
                throw new common_1.BadRequestException('Đơn vị đang ngừng hoạt động');
            }
            targetUser.unitId = dto.unitId;
        }
        if (dto.fullName) {
            targetUser.fullName = dto.fullName.trim();
        }
        if (dto.role) {
            targetUser.role = dto.role;
        }
        if (dto.telegramChatId !== undefined) {
            targetUser.telegramChatId = ((_a = dto.telegramChatId) === null || _a === void 0 ? void 0 : _a.trim()) || undefined;
        }
        const updated = await this.usersService.save(targetUser);
        return {
            id: updated.id,
            username: updated.username,
            fullName: updated.fullName,
            role: updated.role,
            unitId: updated.unitId,
            telegramChatId: updated.telegramChatId,
        };
    }
    async replaceUser(id, dto, req) {
        return this.updateUser(id, dto, req);
    }
    async resetPassword(id, dto, req) {
        const targetUser = await this.usersService.findById(id);
        if (!targetUser) {
            throw new common_1.BadRequestException('Không tìm thấy nhân viên');
        }
        if (req.user.role === role_enum_1.Role.MANAGER && targetUser.unitId !== req.user.unitId) {
            throw new common_1.ForbiddenException('Chỉ reset mật khẩu nhân viên trong cùng đơn vị');
        }
        const password = await bcrypt.hash(dto.newPassword, 10);
        targetUser.password = password;
        await this.usersService.save(targetUser);
        return { success: true };
    }
    async changeMyPassword(req, dto) {
        const user = await this.usersService.findById(req.user.sub || req.user.id);
        if (!user) {
            throw new common_1.BadRequestException('Không tìm thấy tài khoản');
        }
        const isMatch = await bcrypt.compare(dto.currentPassword, user.password);
        if (!isMatch) {
            throw new common_1.BadRequestException('Mật khẩu hiện tại không đúng');
        }
        const sameAsCurrent = await bcrypt.compare(dto.newPassword, user.password);
        if (sameAsCurrent) {
            throw new common_1.BadRequestException('Mật khẩu mới không được trùng mật khẩu hiện tại');
        }
        user.password = await bcrypt.hash(dto.newPassword, 10);
        await this.usersService.save(user);
        return { success: true };
    }
    async getUnits(req) {
        const units = await this.usersService.getUnits();
        if (req.user.role === role_enum_1.Role.ADMIN) {
            return units;
        }
        return units.filter((unit) => unit.id === req.user.unitId);
    }
    async createUnit(dto) {
        const existed = await this.usersService.findUnitByCode(dto.code);
        if (existed) {
            throw new common_1.BadRequestException('Mã đơn vị đã tồn tại');
        }
        if (dto.parentUnitId) {
            const parentUnit = await this.usersService.findUnitById(dto.parentUnitId);
            if (!parentUnit) {
                throw new common_1.BadRequestException('Không tìm thấy đơn vị cha');
            }
        }
        return this.usersService.createUnit(dto);
    }
    async updateUnit(id, dto) {
        const targetUnit = await this.usersService.findUnitById(id);
        if (!targetUnit) {
            throw new common_1.BadRequestException('Không tìm thấy đơn vị');
        }
        if (dto.code && dto.code !== targetUnit.code) {
            const duplicate = await this.usersService.findUnitByCode(dto.code);
            if (duplicate) {
                throw new common_1.BadRequestException('Mã đơn vị đã tồn tại');
            }
        }
        if (dto.parentUnitId) {
            if (dto.parentUnitId === id) {
                throw new common_1.BadRequestException('Đơn vị cha không được trùng chính nó');
            }
            const parentUnit = await this.usersService.findUnitById(dto.parentUnitId);
            if (!parentUnit) {
                throw new common_1.BadRequestException('Không tìm thấy đơn vị cha');
            }
        }
        Object.assign(targetUnit, dto);
        return this.usersService.saveUnit(targetUnit);
    }
    async deleteUnit(id) {
        const targetUnit = await this.usersService.findUnitById(id);
        if (!targetUnit) {
            throw new common_1.BadRequestException('Không tìm thấy đơn vị');
        }
        const childCount = await this.usersService.countChildUnits(id);
        if (childCount > 0) {
            throw new common_1.BadRequestException('Đơn vị đang có đơn vị con, không thể xóa');
        }
        const userCount = await this.usersService.countUsersByUnitId(id);
        if (userCount > 0) {
            throw new common_1.BadRequestException('Đơn vị đang có nhân viên, không thể xóa');
        }
        await this.usersService.removeUnit(targetUnit);
        return { success: true };
    }
    async updateRole(id, dto, req) {
        const targetUser = await this.usersService.findById(id);
        if (!targetUser) {
            throw new common_1.BadRequestException('Không tìm thấy nhân viên');
        }
        if (req.user.role === role_enum_1.Role.MANAGER) {
            if (targetUser.unitId !== req.user.unitId) {
                throw new common_1.ForbiddenException('Chỉ cấu hình quyền trong cùng đơn vị');
            }
            if (dto.role === role_enum_1.Role.ADMIN) {
                throw new common_1.ForbiddenException('Quản lý không được gán quyền ADMIN');
            }
        }
        targetUser.role = dto.role;
        return this.usersService.save(targetUser);
    }
    async updateUnitForUser(id, dto, req) {
        const targetUser = await this.usersService.findById(id);
        if (!targetUser) {
            throw new common_1.BadRequestException('Không tìm thấy nhân viên');
        }
        const nextUnit = await this.usersService.findUnitById(dto.unitId);
        if (!nextUnit) {
            throw new common_1.BadRequestException('Không tìm thấy đơn vị');
        }
        if (!nextUnit.isActive) {
            throw new common_1.BadRequestException('Đơn vị đang ngừng hoạt động');
        }
        if (req.user.role === role_enum_1.Role.MANAGER) {
            if (targetUser.unitId !== req.user.unitId) {
                throw new common_1.ForbiddenException('Chỉ cấu hình nhân viên trong cùng đơn vị');
            }
            if (dto.unitId !== req.user.unitId) {
                throw new common_1.ForbiddenException('Manager không được chuyển nhân viên sang đơn vị khác');
            }
        }
        targetUser.unitId = dto.unitId;
        return this.usersService.save(targetUser);
    }
    async importExcel(file, req) {
        if (!file) {
            throw new common_1.BadRequestException('Thiếu file Excel');
        }
        const workbook = XLSX.read(file.buffer, { type: 'buffer' });
        const firstSheetName = workbook.SheetNames[0];
        const firstSheet = workbook.Sheets[firstSheetName];
        const rows = XLSX.utils.sheet_to_json(firstSheet, { defval: '' });
        if (!rows.length) {
            throw new common_1.BadRequestException('File Excel không có dữ liệu');
        }
        const created = [];
        const skipped = [];
        for (const row of rows) {
            const username = String(row.username || '').trim();
            const passwordRaw = String(row.password || '').trim();
            const fullName = String(row.fullName || '').trim();
            const unitCode = String(row.unitCode || '').trim();
            const roleRaw = String(row.role || '').trim().toUpperCase();
            const telegramChatId = String(row.telegramChatId || '').trim();
            if (!username || !passwordRaw || !fullName) {
                skipped.push({ username, reason: 'Thiếu dữ liệu bắt buộc' });
                continue;
            }
            const existing = await this.usersService.findByUsername(username);
            if (existing) {
                skipped.push({ username, reason: 'Username đã tồn tại' });
                continue;
            }
            const unit = req.user.role === role_enum_1.Role.ADMIN
                ? await this.usersService.findUnitByCode(unitCode)
                : await this.usersService.findUnitById(req.user.unitId);
            if (!unit) {
                skipped.push({ username, reason: 'Không tìm thấy đơn vị' });
                continue;
            }
            const selectedRole = (roleRaw || role_enum_1.Role.EMPLOYEE);
            if (!Object.values(role_enum_1.Role).includes(selectedRole)) {
                skipped.push({ username, reason: 'Role không hợp lệ' });
                continue;
            }
            if (req.user.role === role_enum_1.Role.MANAGER && selectedRole === role_enum_1.Role.ADMIN) {
                skipped.push({ username, reason: 'Manager không được import ADMIN' });
                continue;
            }
            const password = await bcrypt.hash(passwordRaw, 10);
            const user = await this.usersService.create({
                username,
                password,
                fullName,
                unitId: unit.id,
                role: selectedRole,
                telegramChatId: telegramChatId || undefined,
            });
            created.push({
                id: user.id,
                username: user.username,
                fullName: user.fullName,
            });
        }
        return {
            totalRows: rows.length,
            createdCount: created.length,
            skippedCount: skipped.length,
            created,
            skipped,
        };
    }
};
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.MANAGER, role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getList", null);
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_user_dto_1.CreateUserDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "createUser", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.MANAGER, role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_user_dto_1.UpdateUserDto, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "updateUser", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.MANAGER, role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_user_dto_1.UpdateUserDto, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "replaceUser", null);
__decorate([
    (0, common_1.Patch)(':id/reset-password'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.MANAGER, role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, reset_user_password_dto_1.ResetUserPasswordDto, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "resetPassword", null);
__decorate([
    (0, common_1.Patch)('me/change-password'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.EMPLOYEE, role_enum_1.Role.MANAGER, role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, change_password_dto_1.ChangePasswordDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "changeMyPassword", null);
__decorate([
    (0, common_1.Get)('units'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.MANAGER, role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getUnits", null);
__decorate([
    (0, common_1.Post)('units'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_unit_dto_1.CreateUnitDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "createUnit", null);
__decorate([
    (0, common_1.Patch)('units/:id'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_unit_dto_1.UpdateUnitDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "updateUnit", null);
__decorate([
    (0, common_1.Delete)('units/:id'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "deleteUnit", null);
__decorate([
    (0, common_1.Patch)(':id/role'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.MANAGER, role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_user_role_dto_1.UpdateUserRoleDto, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "updateRole", null);
__decorate([
    (0, common_1.Patch)(':id/unit'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.MANAGER, role_enum_1.Role.ADMIN),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_user_unit_dto_1.UpdateUserUnitDto, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "updateUnitForUser", null);
__decorate([
    (0, common_1.Post)('import-excel'),
    (0, roles_decorator_1.Roles)(role_enum_1.Role.MANAGER, role_enum_1.Role.ADMIN),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, common_1.UploadedFile)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "importExcel", null);
UsersController = __decorate([
    (0, common_1.Controller)('users'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [users_service_1.UsersService])
], UsersController);
exports.UsersController = UsersController;
//# sourceMappingURL=users.controller.js.map