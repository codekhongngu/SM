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
exports.EvaluationsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const role_enum_1 = require("../common/enums/role.enum");
const journals_service_1 = require("../journals/journals.service");
const telegram_service_1 = require("../telegram/telegram.service");
const users_service_1 = require("../users/users.service");
const typeorm_2 = require("typeorm");
const evaluation_entity_1 = require("./entities/evaluation.entity");
let EvaluationsService = class EvaluationsService {
    constructor(evaluationsRepository, journalsService, usersService, telegramService, configService) {
        this.evaluationsRepository = evaluationsRepository;
        this.journalsService = journalsService;
        this.usersService = usersService;
        this.telegramService = telegramService;
        this.configService = configService;
    }
    validateManagerNote(payload) {
        if (payload.standardsReviewed === false) {
            return;
        }
        if (payload.deepInquiryStatus === false && !String(payload.deepInquiryNote || '').trim()) {
            throw new common_1.BadRequestException('Bắt buộc nhập ghi chú cho tiêu chí Hỏi sâu hơn');
        }
        if (payload.fullProposalStatus === false &&
            !String(payload.fullProposalNote || '').trim()) {
            throw new common_1.BadRequestException('Bắt buộc nhập ghi chú cho tiêu chí Đề xuất đầy đủ');
        }
        if (payload.persistenceStatus === false &&
            !String(payload.persistenceNote || '').trim()) {
            throw new common_1.BadRequestException('Bắt buộc nhập ghi chú cho tiêu chí Theo đến quyết');
        }
        const hasAnyFalse = payload.deepInquiryStatus === false ||
            payload.fullProposalStatus === false ||
            payload.persistenceStatus === false;
        if (hasAnyFalse && !String(payload.standardsManagerNote || '').trim()) {
            throw new common_1.BadRequestException('Bắt buộc nhập ghi chú phần Giữ chuẩn khi có tiêu chí Chưa thực hiện');
        }
    }
    validateAwarenessCriteria(payload) {
        if (payload.awarenessReviewed === false) {
            return;
        }
        if (payload.awarenessDeepInquiryStatus === false &&
            !String(payload.awarenessDeepInquiryNote || '').trim()) {
            throw new common_1.BadRequestException('Bắt buộc nhập ghi chú tiêu chí Hỏi sâu hơn cho phần Nhận diện');
        }
        if (payload.awarenessFullProposalStatus === false &&
            !String(payload.awarenessFullProposalNote || '').trim()) {
            throw new common_1.BadRequestException('Bắt buộc nhập ghi chú tiêu chí Đề xuất đầy đủ cho phần Nhận diện');
        }
        if (payload.awarenessPersistenceStatus === false &&
            !String(payload.awarenessPersistenceNote || '').trim()) {
            throw new common_1.BadRequestException('Bắt buộc nhập ghi chú tiêu chí Theo đến quyết cho phần Nhận diện');
        }
    }
    buildResultLabel(evaluation) {
        const awarenessPass = !evaluation.awarenessReviewed ||
            (evaluation.awarenessDeepInquiryStatus &&
                evaluation.awarenessFullProposalStatus &&
                evaluation.awarenessPersistenceStatus);
        const standardsPass = !evaluation.standardsReviewed ||
            (evaluation.deepInquiryStatus &&
                evaluation.fullProposalStatus &&
                evaluation.persistenceStatus);
        return awarenessPass && standardsPass
            ? 'Đạt'
            : 'Chưa đạt';
    }
    async resolveManagerAndJournal(journalId, user) {
        const journal = await this.journalsService.findById(journalId);
        if (!journal) {
            throw new common_1.NotFoundException('Không tìm thấy nhật ký');
        }
        if (user.role === role_enum_1.Role.MANAGER && journal.user.unitId !== user.unitId) {
            throw new common_1.ForbiddenException('Chỉ đánh giá nhật ký thuộc cùng đơn vị');
        }
        const manager = user.role === role_enum_1.Role.ADMIN
            ? await this.usersService.findManagerByUnitId(journal.user.unitId)
            : await this.usersService.findById(user.id);
        if (!manager) {
            throw new common_1.BadRequestException('Không xác định được quản lý đánh giá');
        }
        return { journal, manager };
    }
    async notifyEmployeeResult(journal, evaluation) {
        const baseUrl = this.configService.get('APP_BASE_URL') || 'http://localhost:3000';
        const dateLabel = new Date(journal.reportDate || journal.createdAt)
            .toISOString()
            .slice(0, 10);
        const result = this.buildResultLabel(evaluation);
        const message = `Kết quả chấm nhật ký ngày ${dateLabel}: ${result}\n` +
            `=== E-form Nhận diện ===\n` +
            `- Hỏi sâu hơn: ${evaluation.awarenessDeepInquiryStatus ? 'Đã thực hiện' : 'Chưa thực hiện'}\n` +
            `  Ghi chú: ${evaluation.awarenessDeepInquiryNote || 'Không có'}\n` +
            `- Đề xuất đầy đủ: ${evaluation.awarenessFullProposalStatus ? 'Đã thực hiện' : 'Chưa thực hiện'}\n` +
            `  Ghi chú: ${evaluation.awarenessFullProposalNote || 'Không có'}\n` +
            `- Theo đến quyết: ${evaluation.awarenessPersistenceStatus ? 'Đã thực hiện' : 'Chưa thực hiện'}\n` +
            `  Ghi chú: ${evaluation.awarenessPersistenceNote || 'Không có'}\n` +
            `- Tổng kết: ${evaluation.awarenessManagerNote || 'Không có'}\n` +
            `=== E-form Giữ chuẩn ===\n` +
            `- Hỏi sâu hơn: ${evaluation.deepInquiryStatus ? 'Đã thực hiện' : 'Chưa thực hiện'}\n` +
            `  Ghi chú: ${evaluation.deepInquiryNote || 'Không có'}\n` +
            `- Đề xuất đầy đủ: ${evaluation.fullProposalStatus ? 'Đã thực hiện' : 'Chưa thực hiện'}\n` +
            `  Ghi chú: ${evaluation.fullProposalNote || 'Không có'}\n` +
            `- Theo đến quyết: ${evaluation.persistenceStatus ? 'Đã thực hiện' : 'Chưa thực hiện'}\n` +
            `  Ghi chú: ${evaluation.persistenceNote || 'Không có'}\n` +
            `- Tổng kết: ${evaluation.standardsManagerNote || 'Không có'}\n` +
            `Xem phản hồi: ${baseUrl}/journals/${journal.id}`;
        if (journal.user.telegramChatId) {
            await this.telegramService.sendMessage(journal.user.telegramChatId, message);
        }
    }
    async create(createEvaluationDto, user) {
        if (user.role !== role_enum_1.Role.MANAGER && user.role !== role_enum_1.Role.ADMIN) {
            throw new common_1.ForbiddenException('Chỉ quản lý/admin được đánh giá nhật ký');
        }
        this.validateAwarenessCriteria(createEvaluationDto);
        this.validateManagerNote(createEvaluationDto);
        const { journal, manager } = await this.resolveManagerAndJournal(createEvaluationDto.journalId, user);
        const existingEvaluation = await this.evaluationsRepository.findOne({
            journalId: createEvaluationDto.journalId,
        });
        if (existingEvaluation) {
            throw new common_1.BadRequestException('Nhật ký này đã được đánh giá');
        }
        const evaluation = this.evaluationsRepository.create(Object.assign(Object.assign({}, createEvaluationDto), { managerId: manager.id }));
        const savedEvaluation = await this.evaluationsRepository.save(evaluation);
        await this.notifyEmployeeResult(journal, savedEvaluation);
        return savedEvaluation;
    }
    async updateByJournalId(journalId, dto, user) {
        var _a, _b, _c, _d, _e;
        if (user.role !== role_enum_1.Role.MANAGER && user.role !== role_enum_1.Role.ADMIN) {
            throw new common_1.ForbiddenException('Chỉ quản lý/admin được cập nhật đánh giá');
        }
        const { journal, manager } = await this.resolveManagerAndJournal(journalId, user);
        let evaluation = await this.evaluationsRepository.findOne({ journalId });
        if (!evaluation) {
            const required = [
                dto.deepInquiryStatus,
                dto.fullProposalStatus,
                dto.persistenceStatus,
            ];
            if (required.some((item) => item === undefined)) {
                throw new common_1.BadRequestException('Chưa có đánh giá, vui lòng gửi đủ 3 tiêu chí để tạo mới');
            }
            this.validateManagerNote(dto);
            evaluation = this.evaluationsRepository.create({
                journalId,
                managerId: manager.id,
                awarenessReviewed: (_a = dto.awarenessReviewed) !== null && _a !== void 0 ? _a : false,
                awarenessDeepInquiryStatus: (_b = dto.awarenessDeepInquiryStatus) !== null && _b !== void 0 ? _b : false,
                awarenessFullProposalStatus: (_c = dto.awarenessFullProposalStatus) !== null && _c !== void 0 ? _c : false,
                awarenessPersistenceStatus: (_d = dto.awarenessPersistenceStatus) !== null && _d !== void 0 ? _d : false,
                awarenessDeepInquiryNote: dto.awarenessDeepInquiryNote,
                awarenessFullProposalNote: dto.awarenessFullProposalNote,
                awarenessPersistenceNote: dto.awarenessPersistenceNote,
                standardsReviewed: (_e = dto.standardsReviewed) !== null && _e !== void 0 ? _e : true,
                deepInquiryStatus: dto.deepInquiryStatus,
                fullProposalStatus: dto.fullProposalStatus,
                persistenceStatus: dto.persistenceStatus,
                deepInquiryNote: dto.deepInquiryNote,
                fullProposalNote: dto.fullProposalNote,
                persistenceNote: dto.persistenceNote,
                awarenessManagerNote: dto.awarenessManagerNote,
                standardsManagerNote: dto.standardsManagerNote,
            });
        }
        else {
            if (dto.awarenessReviewed !== undefined) {
                evaluation.awarenessReviewed = dto.awarenessReviewed;
            }
            if (dto.awarenessManagerNote !== undefined) {
                evaluation.awarenessManagerNote = dto.awarenessManagerNote;
            }
            if (dto.awarenessDeepInquiryStatus !== undefined) {
                evaluation.awarenessDeepInquiryStatus = dto.awarenessDeepInquiryStatus;
            }
            if (dto.awarenessFullProposalStatus !== undefined) {
                evaluation.awarenessFullProposalStatus = dto.awarenessFullProposalStatus;
            }
            if (dto.awarenessPersistenceStatus !== undefined) {
                evaluation.awarenessPersistenceStatus = dto.awarenessPersistenceStatus;
            }
            if (dto.awarenessDeepInquiryNote !== undefined) {
                evaluation.awarenessDeepInquiryNote = dto.awarenessDeepInquiryNote;
            }
            if (dto.awarenessFullProposalNote !== undefined) {
                evaluation.awarenessFullProposalNote = dto.awarenessFullProposalNote;
            }
            if (dto.awarenessPersistenceNote !== undefined) {
                evaluation.awarenessPersistenceNote = dto.awarenessPersistenceNote;
            }
            if (dto.standardsReviewed !== undefined) {
                evaluation.standardsReviewed = dto.standardsReviewed;
            }
            if (dto.deepInquiryStatus !== undefined) {
                evaluation.deepInquiryStatus = dto.deepInquiryStatus;
            }
            if (dto.fullProposalStatus !== undefined) {
                evaluation.fullProposalStatus = dto.fullProposalStatus;
            }
            if (dto.persistenceStatus !== undefined) {
                evaluation.persistenceStatus = dto.persistenceStatus;
            }
            if (dto.deepInquiryNote !== undefined) {
                evaluation.deepInquiryNote = dto.deepInquiryNote;
            }
            if (dto.fullProposalNote !== undefined) {
                evaluation.fullProposalNote = dto.fullProposalNote;
            }
            if (dto.persistenceNote !== undefined) {
                evaluation.persistenceNote = dto.persistenceNote;
            }
            if (dto.standardsManagerNote !== undefined) {
                evaluation.standardsManagerNote = dto.standardsManagerNote;
            }
            this.validateAwarenessCriteria(evaluation);
            this.validateManagerNote(evaluation);
        }
        const saved = await this.evaluationsRepository.save(evaluation);
        await this.notifyEmployeeResult(journal, saved);
        return saved;
    }
    async updateAwarenessByJournalId(journalId, dto, user) {
        if (user.role !== role_enum_1.Role.MANAGER && user.role !== role_enum_1.Role.ADMIN) {
            throw new common_1.ForbiddenException('Chỉ quản lý/admin được cập nhật đánh giá');
        }
        const { journal, manager } = await this.resolveManagerAndJournal(journalId, user);
        let evaluation = await this.evaluationsRepository.findOne({ journalId });
        if (!evaluation) {
            evaluation = this.evaluationsRepository.create({
                journalId,
                managerId: manager.id,
            });
        }
        if (dto.awarenessReviewed !== undefined) {
            evaluation.awarenessReviewed = dto.awarenessReviewed;
        }
        const required = [
            dto.awarenessDeepInquiryStatus,
            dto.awarenessFullProposalStatus,
            dto.awarenessPersistenceStatus,
        ];
        if (dto.awarenessReviewed === true && required.some((item) => item === undefined)) {
            throw new common_1.BadRequestException('Vui lòng gửi đủ 3 tiêu chí cho phần chấm E-form Nhận diện');
        }
        if (dto.awarenessDeepInquiryStatus !== undefined) {
            evaluation.awarenessDeepInquiryStatus = dto.awarenessDeepInquiryStatus;
        }
        if (dto.awarenessFullProposalStatus !== undefined) {
            evaluation.awarenessFullProposalStatus = dto.awarenessFullProposalStatus;
        }
        if (dto.awarenessPersistenceStatus !== undefined) {
            evaluation.awarenessPersistenceStatus = dto.awarenessPersistenceStatus;
        }
        if (dto.awarenessDeepInquiryNote !== undefined) {
            evaluation.awarenessDeepInquiryNote = dto.awarenessDeepInquiryNote;
        }
        if (dto.awarenessFullProposalNote !== undefined) {
            evaluation.awarenessFullProposalNote = dto.awarenessFullProposalNote;
        }
        if (dto.awarenessPersistenceNote !== undefined) {
            evaluation.awarenessPersistenceNote = dto.awarenessPersistenceNote;
        }
        if (dto.awarenessManagerNote !== undefined) {
            evaluation.awarenessManagerNote = dto.awarenessManagerNote;
        }
        this.validateAwarenessCriteria(evaluation);
        const saved = await this.evaluationsRepository.save(evaluation);
        await this.notifyEmployeeResult(journal, saved);
        return saved;
    }
    async updateStandardsByJournalId(journalId, dto, user) {
        if (user.role !== role_enum_1.Role.MANAGER && user.role !== role_enum_1.Role.ADMIN) {
            throw new common_1.ForbiddenException('Chỉ quản lý/admin được cập nhật đánh giá');
        }
        const { journal, manager } = await this.resolveManagerAndJournal(journalId, user);
        let evaluation = await this.evaluationsRepository.findOne({ journalId });
        if (!evaluation) {
            const required = [
                dto.deepInquiryStatus,
                dto.fullProposalStatus,
                dto.persistenceStatus,
            ];
            if (required.some((item) => item === undefined)) {
                throw new common_1.BadRequestException('Chưa có đánh giá, vui lòng gửi đủ 3 tiêu chí phần Giữ chuẩn');
            }
            evaluation = this.evaluationsRepository.create({
                journalId,
                managerId: manager.id,
            });
        }
        if (dto.standardsReviewed !== undefined) {
            evaluation.standardsReviewed = dto.standardsReviewed;
        }
        if (dto.deepInquiryStatus !== undefined) {
            evaluation.deepInquiryStatus = dto.deepInquiryStatus;
        }
        if (dto.fullProposalStatus !== undefined) {
            evaluation.fullProposalStatus = dto.fullProposalStatus;
        }
        if (dto.persistenceStatus !== undefined) {
            evaluation.persistenceStatus = dto.persistenceStatus;
        }
        if (dto.deepInquiryNote !== undefined) {
            evaluation.deepInquiryNote = dto.deepInquiryNote;
        }
        if (dto.fullProposalNote !== undefined) {
            evaluation.fullProposalNote = dto.fullProposalNote;
        }
        if (dto.persistenceNote !== undefined) {
            evaluation.persistenceNote = dto.persistenceNote;
        }
        if (dto.standardsManagerNote !== undefined) {
            evaluation.standardsManagerNote = dto.standardsManagerNote;
        }
        this.validateManagerNote(evaluation);
        const saved = await this.evaluationsRepository.save(evaluation);
        await this.notifyEmployeeResult(journal, saved);
        return saved;
    }
    async getPendingForManager(user) {
        if (user.role !== role_enum_1.Role.MANAGER && user.role !== role_enum_1.Role.ADMIN) {
            throw new common_1.ForbiddenException('Chỉ quản lý/admin được xem danh sách chờ');
        }
        const journals = await this.journalsService.getList(user);
        return journals.filter((journal) => {
            const evalData = journal.evaluation;
            const needAwarenessReview = !!journal.awarenessSubmittedAt && !(evalData === null || evalData === void 0 ? void 0 : evalData.awarenessReviewed);
            const needStandardsReview = !!journal.standardsSubmittedAt && !(evalData === null || evalData === void 0 ? void 0 : evalData.standardsReviewed);
            return needAwarenessReview || needStandardsReview;
        });
    }
    async getWeeklyAnalytics(user) {
        if (user.role !== role_enum_1.Role.MANAGER && user.role !== role_enum_1.Role.ADMIN) {
            throw new common_1.ForbiddenException('Chỉ quản lý/admin được xem analytics');
        }
        const qb = this.evaluationsRepository
            .createQueryBuilder('evaluation')
            .leftJoinAndSelect('evaluation.journal', 'journal');
        if (user.role === role_enum_1.Role.MANAGER) {
            qb.leftJoin('journal.user', 'user').andWhere('user.unitId = :unitId', {
                unitId: user.unitId,
            });
        }
        const rows = await qb.getMany();
        const now = new Date();
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - 6);
        weekStart.setHours(0, 0, 0, 0);
        const currentWeek = rows.filter((row) => { var _a; return new Date(((_a = row.journal) === null || _a === void 0 ? void 0 : _a.reportDate) || row.createdAt) >= weekStart; });
        const total = currentWeek.length || 1;
        const deepInquiryRate = (currentWeek.filter((row) => row.deepInquiryStatus).length / total) * 100;
        const fullProposalRate = (currentWeek.filter((row) => row.fullProposalStatus).length / total) * 100;
        const persistenceRate = (currentWeek.filter((row) => row.persistenceStatus).length / total) * 100;
        return {
            totalEvaluations: currentWeek.length,
            deepInquiryRate: Number(deepInquiryRate.toFixed(2)),
            fullProposalRate: Number(fullProposalRate.toFixed(2)),
            persistenceRate: Number(persistenceRate.toFixed(2)),
        };
    }
};
EvaluationsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(evaluation_entity_1.Evaluation)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        journals_service_1.JournalsService,
        users_service_1.UsersService,
        telegram_service_1.TelegramService,
        config_1.ConfigService])
], EvaluationsService);
exports.EvaluationsService = EvaluationsService;
//# sourceMappingURL=evaluations.service.js.map