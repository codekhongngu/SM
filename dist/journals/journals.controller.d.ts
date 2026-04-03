import { CreateJournalDto } from './dto/create-journal.dto';
import { SubmitAwarenessDto } from './dto/submit-awareness.dto';
import { SubmitStandardsDto } from './dto/submit-standards.dto';
import { JournalsService } from './journals.service';
export declare class JournalsController {
    private readonly journalsService;
    constructor(journalsService: JournalsService);
    create(createJournalDto: CreateJournalDto, req: any): Promise<import("./entities/journal.entity").Journal>;
    submitAwareness(dto: SubmitAwarenessDto, req: any): Promise<import("./entities/journal.entity").Journal>;
    submitStandards(dto: SubmitStandardsDto, req: any): Promise<import("./entities/journal.entity").Journal>;
    getList(req: any, fromDate?: string, toDate?: string, status?: string): Promise<import("./entities/journal.entity").Journal[]>;
    findById(id: string): Promise<import("./entities/journal.entity").Journal>;
}
