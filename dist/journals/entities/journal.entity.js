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
exports.Journal = void 0;
const evaluation_entity_1 = require("../../evaluations/entities/evaluation.entity");
const user_entity_1 = require("../../users/entities/user.entity");
const journal_high_income_eform_entity_1 = require("./journal-high-income-eform.entity");
const typeorm_1 = require("typeorm");
let Journal = class Journal {
};
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Journal.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, (user) => user.journals, { eager: true }),
    (0, typeorm_1.JoinColumn)({ name: 'userId' }),
    __metadata("design:type", user_entity_1.User)
], Journal.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Journal.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'date', default: () => 'CURRENT_DATE' }),
    __metadata("design:type", String)
], Journal.prototype, "reportDate", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Journal.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', default: '' }),
    __metadata("design:type", String)
], Journal.prototype, "avoidance", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', default: '' }),
    __metadata("design:type", String)
], Journal.prototype, "selfLimit", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', default: '' }),
    __metadata("design:type", String)
], Journal.prototype, "earlyStop", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', default: '' }),
    __metadata("design:type", String)
], Journal.prototype, "blaming", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'jsonb',
        default: () => '\'{"deepInquiry":false,"fullConsult":false,"persistence":false}\'',
    }),
    __metadata("design:type", Object)
], Journal.prototype, "standardsKept", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', default: '' }),
    __metadata("design:type", String)
], Journal.prototype, "standardsKeptText", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', default: '' }),
    __metadata("design:type", String)
], Journal.prototype, "backslideSigns", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', default: '' }),
    __metadata("design:type", String)
], Journal.prototype, "solution", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], Journal.prototype, "awarenessSubmittedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], Journal.prototype, "standardsSubmittedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    __metadata("design:type", Number)
], Journal.prototype, "awarenessUpdateCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    __metadata("design:type", Number)
], Journal.prototype, "standardsUpdateCount", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => evaluation_entity_1.Evaluation, (evaluation) => evaluation.journal),
    __metadata("design:type", evaluation_entity_1.Evaluation)
], Journal.prototype, "evaluation", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => journal_high_income_eform_entity_1.JournalHighIncomeEform, (eform) => eform.journal),
    __metadata("design:type", journal_high_income_eform_entity_1.JournalHighIncomeEform)
], Journal.prototype, "highIncomeEform", void 0);
Journal = __decorate([
    (0, typeorm_1.Entity)('journals'),
    (0, typeorm_1.Index)(['userId', 'reportDate'], { unique: true })
], Journal);
exports.Journal = Journal;
//# sourceMappingURL=journal.entity.js.map