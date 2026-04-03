"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const auth_module_1 = require("./auth/auth.module");
const users_module_1 = require("./users/users.module");
const journals_module_1 = require("./journals/journals.module");
const evaluations_module_1 = require("./evaluations/evaluations.module");
const dashboard_module_1 = require("./dashboard/dashboard.module");
const telegram_module_1 = require("./telegram/telegram.module");
const common_module_1 = require("./common/common.module");
const catalogs_module_1 = require("./catalogs/catalogs.module");
const ui_controller_1 = require("./ui.controller");
const user_entity_1 = require("./users/entities/user.entity");
const unit_entity_1 = require("./users/entities/unit.entity");
const journal_entity_1 = require("./journals/entities/journal.entity");
const evaluation_entity_1 = require("./evaluations/entities/evaluation.entity");
const journal_high_income_eform_entity_1 = require("./journals/entities/journal-high-income-eform.entity");
const catalog_item_entity_1 = require("./catalogs/entities/catalog-item.entity");
let AppModule = class AppModule {
};
AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (configService) => {
                    const databaseUrl = configService.get('DATABASE_URL', '');
                    const dbSync = configService.get('DB_SYNC', 'true') === 'true';
                    const requireSsl = configService.get('DB_SSL', '') === 'true' ||
                        /sslmode=require/i.test(databaseUrl);
                    return Object.assign(Object.assign(Object.assign({ type: 'postgres' }, (databaseUrl
                        ? { url: databaseUrl }
                        : {
                            host: configService.get('DB_HOST', 'localhost'),
                            port: Number(configService.get('DB_PORT', 5432)),
                            username: configService.get('DB_USER', 'postgres'),
                            password: configService.get('DB_PASSWORD', 'postgres'),
                            database: configService.get('DB_NAME', 'sales_behavior'),
                        })), { entities: [unit_entity_1.Unit, user_entity_1.User, journal_entity_1.Journal, evaluation_entity_1.Evaluation, journal_high_income_eform_entity_1.JournalHighIncomeEform, catalog_item_entity_1.CatalogItem], synchronize: dbSync }), (requireSsl
                        ? { ssl: { rejectUnauthorized: false }, extra: { ssl: { rejectUnauthorized: false } } }
                        : {}));
                },
            }),
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            journals_module_1.JournalsModule,
            evaluations_module_1.EvaluationsModule,
            dashboard_module_1.DashboardModule,
            catalogs_module_1.CatalogsModule,
            telegram_module_1.TelegramModule,
            common_module_1.CommonModule,
        ],
        controllers: [app_controller_1.AppController, ui_controller_1.UiController],
        providers: [app_service_1.AppService],
    })
], AppModule);
exports.AppModule = AppModule;
//# sourceMappingURL=app.module.js.map