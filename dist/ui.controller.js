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
exports.UiController = void 0;
const common_1 = require("@nestjs/common");
const fs_1 = require("fs");
const path_1 = require("path");
let UiController = class UiController {
    resolvePublicFile(fileName) {
        const candidates = [
            (0, path_1.join)(process.cwd(), 'public', fileName),
            (0, path_1.join)(__dirname, '..', 'public', fileName),
            (0, path_1.join)(__dirname, 'public', fileName),
        ];
        return candidates.find((filePath) => (0, fs_1.existsSync)(filePath));
    }
    getIndex(res) {
        const filePath = this.resolvePublicFile('index.html');
        if (!filePath) {
            return res.status(404).json({ message: 'index.html not found' });
        }
        return res.sendFile(filePath);
    }
    getEmployee(res) {
        const filePath = this.resolvePublicFile('employee.html');
        if (!filePath) {
            return res.status(404).json({ message: 'employee.html not found' });
        }
        return res.sendFile(filePath);
    }
    getManager(res) {
        const filePath = this.resolvePublicFile('manager.html');
        if (!filePath) {
            return res.status(404).json({ message: 'manager.html not found' });
        }
        return res.sendFile(filePath);
    }
    getCatalog(res) {
        const filePath = this.resolvePublicFile('catalog.html');
        if (!filePath) {
            return res.status(404).json({ message: 'catalog.html not found' });
        }
        return res.sendFile(filePath);
    }
    getEmployees(res) {
        const filePath = this.resolvePublicFile('employees.html');
        if (!filePath) {
            return res.status(404).json({ message: 'employees.html not found' });
        }
        return res.sendFile(filePath);
    }
    getStyles(res) {
        const filePath = this.resolvePublicFile('styles.css');
        if (!filePath) {
            return res.status(404).json({ message: 'styles.css not found' });
        }
        return res.sendFile(filePath);
    }
};
__decorate([
    (0, common_1.Get)('index.html'),
    __param(0, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], UiController.prototype, "getIndex", null);
__decorate([
    (0, common_1.Get)('employee.html'),
    __param(0, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], UiController.prototype, "getEmployee", null);
__decorate([
    (0, common_1.Get)('manager.html'),
    __param(0, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], UiController.prototype, "getManager", null);
__decorate([
    (0, common_1.Get)('catalog.html'),
    __param(0, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], UiController.prototype, "getCatalog", null);
__decorate([
    (0, common_1.Get)('employees.html'),
    __param(0, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], UiController.prototype, "getEmployees", null);
__decorate([
    (0, common_1.Get)('styles.css'),
    __param(0, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], UiController.prototype, "getStyles", null);
UiController = __decorate([
    (0, common_1.Controller)()
], UiController);
exports.UiController = UiController;
//# sourceMappingURL=ui.controller.js.map