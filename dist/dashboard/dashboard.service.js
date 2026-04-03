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
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const role_enum_1 = require("../common/enums/role.enum");
const evaluation_entity_1 = require("../evaluations/entities/evaluation.entity");
const journal_entity_1 = require("../journals/entities/journal.entity");
const unit_entity_1 = require("../users/entities/unit.entity");
const user_entity_1 = require("../users/entities/user.entity");
const typeorm_2 = require("typeorm");
let DashboardService = class DashboardService {
    constructor(journalsRepository, evaluationsRepository, usersRepository, unitsRepository) {
        this.journalsRepository = journalsRepository;
        this.evaluationsRepository = evaluationsRepository;
        this.usersRepository = usersRepository;
        this.unitsRepository = unitsRepository;
    }
    getPeriodDays(period) {
        if (period === 'week')
            return 7;
        if (period === 'quarter')
            return 90;
        return 30;
    }
    getStartDate(period) {
        const days = this.getPeriodDays(period);
        const date = new Date();
        date.setDate(date.getDate() - (days - 1));
        date.setHours(0, 0, 0, 0);
        return date;
    }
    getWeekStart(date) {
        const cloned = new Date(date);
        const day = cloned.getDay() || 7;
        cloned.setDate(cloned.getDate() - day + 1);
        cloned.setHours(0, 0, 0, 0);
        return cloned;
    }
    dateKey(date) {
        return date.toISOString().slice(0, 10);
    }
    async getMetrics() {
        const totalJournals = await this.journalsRepository.count();
        const compliedCountRaw = await this.journalsRepository
            .createQueryBuilder('journal')
            .select('COUNT(journal.id)', 'count')
            .where('journal.awarenessSubmittedAt IS NOT NULL')
            .andWhere('journal.standardsSubmittedAt IS NOT NULL')
            .getRawOne();
        const declinedCountRaw = await this.journalsRepository
            .createQueryBuilder('journal')
            .select('COUNT(journal.id)', 'count')
            .where("COALESCE(journal.backslideSigns, '') <> ''")
            .getRawOne();
        const compliedCount = Number((compliedCountRaw === null || compliedCountRaw === void 0 ? void 0 : compliedCountRaw.count) || 0);
        const declinedCount = Number((declinedCountRaw === null || declinedCountRaw === void 0 ? void 0 : declinedCountRaw.count) || 0);
        const complianceRate = totalJournals === 0 ? 0 : (compliedCount / totalJournals) * 100;
        const declineRate = totalJournals === 0 ? 0 : (declinedCount / totalJournals) * 100;
        return {
            totalJournals,
            compliedCount,
            declinedCount,
            complianceRate: Number(complianceRate.toFixed(2)),
            declineRate: Number(declineRate.toFixed(2)),
        };
    }
    async getBehaviorAnalytics(currentUser, filters) {
        const startDate = this.getStartDate(filters.period);
        const startDateKey = this.dateKey(startDate);
        const scopeUnitId = currentUser.role === role_enum_1.Role.MANAGER ? currentUser.unitId : filters.unitId;
        const journalQb = this.journalsRepository
            .createQueryBuilder('journal')
            .leftJoinAndSelect('journal.user', 'user')
            .leftJoinAndSelect('user.unit', 'unit')
            .leftJoinAndSelect('journal.evaluation', 'evaluation')
            .where('journal.reportDate >= :startDateKey', { startDateKey });
        if (scopeUnitId) {
            journalQb.andWhere('user.unitId = :scopeUnitId', { scopeUnitId });
        }
        const journals = await journalQb.getMany();
        const employeesQb = this.usersRepository
            .createQueryBuilder('user')
            .where('user.role = :employeeRole', { employeeRole: role_enum_1.Role.EMPLOYEE });
        if (scopeUnitId) {
            employeesQb.andWhere('user.unitId = :scopeUnitId', { scopeUnitId });
        }
        else if (currentUser.role === role_enum_1.Role.MANAGER) {
            employeesQb.andWhere('user.unitId = :managerUnitId', {
                managerUnitId: currentUser.unitId,
            });
        }
        const totalEmployees = await employeesQb.getCount();
        const totalJournals = journals.length;
        const submittedCount = journals.filter((item) => item.awarenessSubmittedAt && item.standardsSubmittedAt).length;
        const complianceRate = totalJournals === 0 ? 0 : (submittedCount / totalJournals) * 100;
        const evaluations = journals
            .map((item) => item.evaluation)
            .filter((item) => !!item);
        const totalEvaluations = evaluations.length || 1;
        const standardsDeepDone = evaluations.filter((item) => item.deepInquiryStatus).length;
        const standardsFullDone = evaluations.filter((item) => item.fullProposalStatus).length;
        const standardsPersistenceDone = evaluations.filter((item) => item.persistenceStatus).length;
        const standardsDeepRate = (standardsDeepDone / totalEvaluations) * 100;
        const standardsFullRate = (standardsFullDone / totalEvaluations) * 100;
        const standardsPersistenceRate = (standardsPersistenceDone / totalEvaluations) * 100;
        const averagePassRate = (standardsDeepRate + standardsFullRate + standardsPersistenceRate) / 3;
        const barData = [
            {
                skill: 'Hỏi sâu',
                daThucHien: standardsDeepDone,
                chuaThucHien: totalEvaluations - standardsDeepDone,
            },
            {
                skill: 'Đề xuất đủ',
                daThucHien: standardsFullDone,
                chuaThucHien: totalEvaluations - standardsFullDone,
            },
            {
                skill: 'Theo đến quyết',
                daThucHien: standardsPersistenceDone,
                chuaThucHien: totalEvaluations - standardsPersistenceDone,
            },
        ];
        const radarData = [
            { metric: 'Hỏi sâu', value: Number(standardsDeepRate.toFixed(2)) },
            { metric: 'Đề xuất đủ', value: Number(standardsFullRate.toFixed(2)) },
            { metric: 'Theo đến quyết', value: Number(standardsPersistenceRate.toFixed(2)) },
        ];
        const now = new Date();
        const weekBuckets = Array.from({ length: 12 }).map((_, idx) => {
            const start = this.getWeekStart(new Date(now));
            start.setDate(start.getDate() - (11 - idx) * 7);
            return {
                key: this.dateKey(start),
                label: `Tuần ${idx + 1}`,
                total: 0,
                pass: 0,
            };
        });
        const bucketMap = new Map(weekBuckets.map((item) => [item.key, item]));
        journals.forEach((journal) => {
            const reportDate = new Date(journal.reportDate || journal.createdAt);
            const weekStart = this.dateKey(this.getWeekStart(reportDate));
            const bucket = bucketMap.get(weekStart);
            if (!bucket)
                return;
            bucket.total += 1;
            const evalData = journal.evaluation;
            if (evalData &&
                evalData.deepInquiryStatus &&
                evalData.fullProposalStatus &&
                evalData.persistenceStatus) {
                bucket.pass += 1;
            }
        });
        const lineData = weekBuckets.map((item) => ({
            week: item.label,
            value: item.total === 0 ? 0 : Number(((item.pass / item.total) * 100).toFixed(2)),
        }));
        const reasonCounter = new Map();
        journals.forEach((journal) => {
            const reasons = String(journal.blaming || '')
                .split(/[,;\n]+/g)
                .map((item) => item.trim().toLowerCase())
                .filter((item) => item.length > 2);
            reasons.forEach((reason) => {
                reasonCounter.set(reason, (reasonCounter.get(reason) || 0) + 1);
            });
        });
        const topReasons = [...reasonCounter.entries()]
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map((item) => ({ text: item[0], count: item[1] }));
        const unitOptionsQb = this.unitsRepository.createQueryBuilder('unit');
        if (currentUser.role === role_enum_1.Role.MANAGER) {
            unitOptionsQb.where('unit.id = :unitId', { unitId: currentUser.unitId });
        }
        const unitOptions = await unitOptionsQb.orderBy('unit.code', 'ASC').getMany();
        let unitComparison = [];
        if (currentUser.role === role_enum_1.Role.ADMIN && !scopeUnitId) {
            const grouped = new Map();
            journals.forEach((journal) => {
                var _a, _b, _c;
                const unitId = ((_a = journal.user) === null || _a === void 0 ? void 0 : _a.unitId) || 'unknown';
                const unitName = ((_c = (_b = journal.user) === null || _b === void 0 ? void 0 : _b.unit) === null || _c === void 0 ? void 0 : _c.name) || 'Không xác định';
                if (!grouped.has(unitId)) {
                    grouped.set(unitId, { unitName, total: 0, deep: 0, full: 0, persistence: 0 });
                }
                const row = grouped.get(unitId);
                if (!journal.evaluation)
                    return;
                row.total += 1;
                if (journal.evaluation.deepInquiryStatus)
                    row.deep += 1;
                if (journal.evaluation.fullProposalStatus)
                    row.full += 1;
                if (journal.evaluation.persistenceStatus)
                    row.persistence += 1;
            });
            unitComparison = [...grouped.entries()].map(([unitId, value]) => ({
                unitId,
                unitName: value.unitName,
                deepInquiryRate: value.total === 0 ? 0 : Number(((value.deep / value.total) * 100).toFixed(2)),
                fullProposalRate: value.total === 0 ? 0 : Number(((value.full / value.total) * 100).toFixed(2)),
                persistenceRate: value.total === 0 ? 0 : Number(((value.persistence / value.total) * 100).toFixed(2)),
            }));
        }
        return {
            filters: {
                period: filters.period || 'month',
                unitId: scopeUnitId || null,
            },
            kpis: {
                totalEmployees,
                complianceRate: Number(complianceRate.toFixed(2)),
                averagePassRate: Number(averagePassRate.toFixed(2)),
            },
            charts: {
                barData,
                radarData,
                lineData,
            },
            topReasons,
            unitOptions: unitOptions.map((unit) => ({
                id: unit.id,
                code: unit.code,
                name: unit.name,
            })),
            unitComparison,
            scope: currentUser.role === role_enum_1.Role.ADMIN ? 'ADMIN' : 'MANAGER',
        };
    }
};
DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(journal_entity_1.Journal)),
    __param(1, (0, typeorm_1.InjectRepository)(evaluation_entity_1.Evaluation)),
    __param(2, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(3, (0, typeorm_1.InjectRepository)(unit_entity_1.Unit)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], DashboardService);
exports.DashboardService = DashboardService;
//# sourceMappingURL=dashboard.service.js.map