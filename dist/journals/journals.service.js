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
exports.JournalsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const role_enum_1 = require("../common/enums/role.enum");
const telegram_service_1 = require("../telegram/telegram.service");
const users_service_1 = require("../users/users.service");
const typeorm_2 = require("typeorm");
const journal_entity_1 = require("./entities/journal.entity");
let JournalsService = class JournalsService {
    constructor(journalsRepository, usersService, telegramService, configService) {
        this.journalsRepository = journalsRepository;
        this.usersService = usersService;
        this.telegramService = telegramService;
        this.configService = configService;
    }
    normalizeReportDate(reportDate) {
        return reportDate ? reportDate.slice(0, 10) : new Date().toISOString().slice(0, 10);
    }
    parseStandardsFromText(text) {
        const normalized = (text || '').toLowerCase();
        return {
            deepInquiry: normalized.includes('hỏi sâu') ||
                normalized.includes('hoi sau') ||
                normalized.includes('đào sâu') ||
                normalized.includes('dao sau'),
            fullConsult: normalized.includes('tư vấn đủ') ||
                normalized.includes('tu van du') ||
                normalized.includes('tv đủ') ||
                normalized.includes('tv du'),
            persistence: normalized.includes('theo đến cùng') ||
                normalized.includes('theo den cung') ||
                normalized.includes('bám khách') ||
                normalized.includes('bam khach'),
        };
    }
    async getOrCreateDailyJournal(user, reportDate) {
        const existing = await this.journalsRepository.findOne({
            userId: user.id,
            reportDate,
        });
        if (existing) {
            return existing;
        }
        const journal = this.journalsRepository.create({
            userId: user.id,
            reportDate,
        });
        return this.journalsRepository.save(journal);
    }
    trimText(value, max = 220) {
        const text = String(value || '').trim().replace(/\s+/g, ' ');
        if (text.length <= max) {
            return text;
        }
        return `${text.slice(0, max)}...`;
    }
    async notifyEformUpdate(params) {
        const unit = await this.usersService.findUnitById(params.user.unitId);
        const baseUrl = this.configService.get('APP_BASE_URL') || 'http://localhost:3000';
        const detailsText = params.details
            .filter((item) => !!item)
            .map((item) => `- ${item}`)
            .join('\n');
        const message = `Nhân viên ${params.user.fullName} vừa ${params.action} ${params.eformName}\n` +
            `Ngày: ${params.reportDate}\n` +
            `${detailsText}\n` +
            `Xem chi tiết: ${baseUrl}/journals/${params.journalId}`;
        if (unit === null || unit === void 0 ? void 0 : unit.telegramGroupChatId) {
            await this.telegramService.sendMessage(unit.telegramGroupChatId, message);
        }
    }
    async create(createJournalDto, user) {
        if (user.role !== role_enum_1.Role.EMPLOYEE) {
            throw new common_1.ForbiddenException('Chỉ nhân viên được nộp nhật ký');
        }
        const awareness = {
            avoidance: createJournalDto.avoidance,
            selfLimit: createJournalDto.selfLimit,
            earlyStop: createJournalDto.earlyStop,
            blaming: createJournalDto.blaming,
            reportDate: createJournalDto.reportDate,
        };
        const standards = {
            standardsKeptText: createJournalDto.standardsKeptText,
            backslideSigns: createJournalDto.backslideSigns,
            solution: createJournalDto.solution,
            reportDate: createJournalDto.reportDate,
        };
        await this.submitAwareness(awareness, user);
        return this.submitStandards(standards, user);
    }
    async submitAwareness(dto, user) {
        if (user.role !== role_enum_1.Role.EMPLOYEE) {
            throw new common_1.ForbiddenException('Chỉ nhân viên được nộp nhật ký');
        }
        const reportDate = this.normalizeReportDate(dto.reportDate);
        const journal = await this.getOrCreateDailyJournal(user, reportDate);
        if (journal.awarenessSubmittedAt && journal.awarenessUpdateCount >= 1) {
            throw new common_1.BadRequestException('E-form Nhận diện chỉ được cập nhật tối đa 1 lần trong ngày');
        }
        journal.avoidance = dto.avoidance;
        journal.selfLimit = dto.selfLimit;
        journal.earlyStop = dto.earlyStop;
        journal.blaming = dto.blaming;
        const isFirstSubmit = !journal.awarenessSubmittedAt;
        journal.awarenessSubmittedAt = new Date();
        if (!isFirstSubmit) {
            journal.awarenessUpdateCount += 1;
        }
        const saved = await this.journalsRepository.save(journal);
        await this.notifyEformUpdate({
            user,
            journalId: saved.id,
            reportDate,
            eformName: 'E-form Nhận diện',
            action: isFirstSubmit ? 'nộp' : 'cập nhật',
            details: [
                `Né tránh: ${this.trimText(dto.avoidance)}`,
                `Tự loại gói: ${this.trimText(dto.selfLimit)}`,
                `Dừng tư vấn sớm: ${this.trimText(dto.earlyStop)}`,
                `Đổ lỗi: ${this.trimText(dto.blaming)}`,
            ],
        });
        return saved;
    }
    async submitStandards(dto, user) {
        if (user.role !== role_enum_1.Role.EMPLOYEE) {
            throw new common_1.ForbiddenException('Chỉ nhân viên được nộp nhật ký');
        }
        const reportDate = this.normalizeReportDate(dto.reportDate);
        const journal = await this.getOrCreateDailyJournal(user, reportDate);
        if (journal.standardsSubmittedAt && journal.standardsUpdateCount >= 1) {
            throw new common_1.BadRequestException('E-form Giữ chuẩn chỉ được cập nhật tối đa 1 lần trong ngày');
        }
        journal.standardsKeptText = dto.standardsKeptText;
        journal.standardsKept = this.parseStandardsFromText(dto.standardsKeptText);
        journal.backslideSigns = dto.backslideSigns;
        journal.solution = dto.solution;
        const isFirstSubmit = !journal.standardsSubmittedAt;
        journal.standardsSubmittedAt = new Date();
        if (!isFirstSubmit) {
            journal.standardsUpdateCount += 1;
        }
        const saved = await this.journalsRepository.save(journal);
        await this.notifyEformUpdate({
            user,
            journalId: saved.id,
            reportDate,
            eformName: 'E-form Giữ chuẩn',
            action: isFirstSubmit ? 'nộp' : 'cập nhật',
            details: [
                `Chuẩn đã giữ: ${this.trimText(dto.standardsKeptText)}`,
                `Dấu hiệu tụt chuẩn: ${this.trimText(dto.backslideSigns)}`,
                `Giải pháp: ${this.trimText(dto.solution)}`,
            ],
        });
        return saved;
    }
    getList(user, filters) {
        const qb = this.journalsRepository
            .createQueryBuilder('journal')
            .leftJoinAndSelect('journal.user', 'user')
            .leftJoinAndSelect('journal.evaluation', 'evaluation')
            .leftJoinAndSelect('evaluation.manager', 'manager')
            .orderBy('journal.reportDate', 'DESC')
            .addOrderBy('journal.createdAt', 'DESC');
        if (user.role === role_enum_1.Role.EMPLOYEE) {
            qb.andWhere('journal.userId = :userId', { userId: user.id });
        }
        else if (user.role === role_enum_1.Role.MANAGER) {
            qb.andWhere('user.unitId = :unitId', { unitId: user.unitId });
        }
        if (filters === null || filters === void 0 ? void 0 : filters.fromDate) {
            qb.andWhere('journal.reportDate >= :fromDate', { fromDate: filters.fromDate });
        }
        if (filters === null || filters === void 0 ? void 0 : filters.toDate) {
            qb.andWhere('journal.reportDate <= :toDate', { toDate: filters.toDate });
        }
        if ((filters === null || filters === void 0 ? void 0 : filters.status) === 'graded') {
            qb.andWhere('evaluation.id IS NOT NULL');
        }
        else if ((filters === null || filters === void 0 ? void 0 : filters.status) === 'pending') {
            qb.andWhere('evaluation.id IS NULL');
        }
        return qb.getMany();
    }
    async findById(id) {
        return this.journalsRepository.findOne(id, {
            relations: ['user', 'evaluation', 'evaluation.manager'],
        });
    }
};
JournalsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(journal_entity_1.Journal)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        users_service_1.UsersService,
        telegram_service_1.TelegramService,
        config_1.ConfigService])
], JournalsService);
exports.JournalsService = JournalsService;
//# sourceMappingURL=journals.service.js.map