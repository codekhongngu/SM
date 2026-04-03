"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JournalsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const journals_controller_1 = require("./journals.controller");
const journals_service_1 = require("./journals.service");
const journal_entity_1 = require("./entities/journal.entity");
const journal_high_income_eform_entity_1 = require("./entities/journal-high-income-eform.entity");
const users_module_1 = require("../users/users.module");
const telegram_module_1 = require("../telegram/telegram.module");
const ownership_guard_1 = require("../common/guards/ownership.guard");
const roles_guard_1 = require("../common/guards/roles.guard");
let JournalsModule = class JournalsModule {
};
JournalsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([journal_entity_1.Journal, journal_high_income_eform_entity_1.JournalHighIncomeEform]),
            users_module_1.UsersModule,
            telegram_module_1.TelegramModule,
        ],
        controllers: [journals_controller_1.JournalsController],
        providers: [journals_service_1.JournalsService, ownership_guard_1.OwnershipGuard, roles_guard_1.RolesGuard],
        exports: [journals_service_1.JournalsService, typeorm_1.TypeOrmModule],
    })
], JournalsModule);
exports.JournalsModule = JournalsModule;
//# sourceMappingURL=journals.module.js.map