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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = require("bcrypt");
const role_enum_1 = require("../common/enums/role.enum");
const users_service_1 = require("../users/users.service");
let AuthService = class AuthService {
    constructor(usersService, jwtService) {
        this.usersService = usersService;
        this.jwtService = jwtService;
    }
    async register(registerDto) {
        const existingUser = await this.usersService.findByUsername(registerDto.username);
        if (existingUser) {
            throw new common_1.BadRequestException('Username đã tồn tại');
        }
        const unit = await this.usersService.findUnitById(registerDto.unitId);
        if (!unit) {
            throw new common_1.BadRequestException('Đơn vị không tồn tại');
        }
        const password = await bcrypt.hash(registerDto.password, 10);
        const user = await this.usersService.create(Object.assign(Object.assign({}, registerDto), { password, role: registerDto.role || role_enum_1.Role.EMPLOYEE }));
        return this.buildAuthResponse(user);
    }
    async login(loginDto) {
        const user = await this.usersService.findByUsername(loginDto.username);
        if (!user) {
            throw new common_1.UnauthorizedException('Sai tài khoản hoặc mật khẩu');
        }
        const isMatch = await bcrypt.compare(loginDto.password, user.password);
        if (!isMatch) {
            throw new common_1.UnauthorizedException('Sai tài khoản hoặc mật khẩu');
        }
        return this.buildAuthResponse(user);
    }
    buildAuthResponse(user) {
        var _a;
        const payload = {
            sub: user.id,
            username: user.username,
            role: user.role,
            unitId: user.unitId,
            unitName: (_a = user.unit) === null || _a === void 0 ? void 0 : _a.name,
            fullName: user.fullName,
        };
        const accessToken = this.jwtService.sign(payload);
        return {
            accessToken,
            user: payload,
        };
    }
};
AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        jwt_1.JwtService])
], AuthService);
exports.AuthService = AuthService;
//# sourceMappingURL=auth.service.js.map