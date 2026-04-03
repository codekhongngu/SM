import { ConfigService } from '@nestjs/config';
import { JournalsService } from 'src/journals/journals.service';
import { TelegramService } from 'src/telegram/telegram.service';
import { UsersService } from 'src/users/users.service';
import { Repository } from 'typeorm';
import { CreateEvaluationDto } from './dto/create-evaluation.dto';
import { UpdateEvaluationDto } from './dto/update-evaluation.dto';
import { Evaluation } from './entities/evaluation.entity';
export declare class EvaluationsService {
    private readonly evaluationsRepository;
    private readonly journalsService;
    private readonly usersService;
    private readonly telegramService;
    private readonly configService;
    constructor(evaluationsRepository: Repository<Evaluation>, journalsService: JournalsService, usersService: UsersService, telegramService: TelegramService, configService: ConfigService);
    private validateManagerNote;
    private validateAwarenessCriteria;
    private buildResultLabel;
    private resolveManagerAndJournal;
    private notifyEmployeeResult;
    create(createEvaluationDto: CreateEvaluationDto, user: any): Promise<Evaluation>;
    updateByJournalId(journalId: string, dto: UpdateEvaluationDto, user: any): Promise<Evaluation>;
    updateAwarenessByJournalId(journalId: string, dto: UpdateEvaluationDto, user: any): Promise<Evaluation>;
    updateStandardsByJournalId(journalId: string, dto: UpdateEvaluationDto, user: any): Promise<Evaluation>;
    getPendingForManager(user: any): Promise<import("../journals/entities/journal.entity").Journal[]>;
    getWeeklyAnalytics(user: any): Promise<{
        totalEvaluations: number;
        deepInquiryRate: number;
        fullProposalRate: number;
        persistenceRate: number;
    }>;
}
