import { ConfigService } from '@nestjs/config';
import { TelegramService } from 'src/telegram/telegram.service';
import { UsersService } from 'src/users/users.service';
import { Repository } from 'typeorm';
import { CreateJournalDto } from './dto/create-journal.dto';
import { SubmitAwarenessDto } from './dto/submit-awareness.dto';
import { SubmitStandardsDto } from './dto/submit-standards.dto';
import { Journal } from './entities/journal.entity';
export declare class JournalsService {
    private readonly journalsRepository;
    private readonly usersService;
    private readonly telegramService;
    private readonly configService;
    constructor(journalsRepository: Repository<Journal>, usersService: UsersService, telegramService: TelegramService, configService: ConfigService);
    private normalizeReportDate;
    private parseStandardsFromText;
    private getOrCreateDailyJournal;
    private trimText;
    private notifyEformUpdate;
    create(createJournalDto: CreateJournalDto, user: any): Promise<Journal>;
    submitAwareness(dto: SubmitAwarenessDto, user: any): Promise<Journal>;
    submitStandards(dto: SubmitStandardsDto, user: any): Promise<Journal>;
    getList(user: any, filters?: {
        fromDate?: string;
        toDate?: string;
        status?: string;
    }): Promise<Journal[]>;
    findById(id: string): Promise<Journal>;
}
