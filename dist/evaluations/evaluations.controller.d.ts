import { CreateEvaluationDto } from './dto/create-evaluation.dto';
import { UpdateEvaluationDto } from './dto/update-evaluation.dto';
import { EvaluationsService } from './evaluations.service';
export declare class EvaluationsController {
    private readonly evaluationsService;
    constructor(evaluationsService: EvaluationsService);
    create(createEvaluationDto: CreateEvaluationDto, req: any): Promise<import("./entities/evaluation.entity").Evaluation>;
    updateByJournalId(journalId: string, dto: UpdateEvaluationDto, req: any): Promise<import("./entities/evaluation.entity").Evaluation>;
    updateAwarenessByJournalId(journalId: string, dto: UpdateEvaluationDto, req: any): Promise<import("./entities/evaluation.entity").Evaluation>;
    updateStandardsByJournalId(journalId: string, dto: UpdateEvaluationDto, req: any): Promise<import("./entities/evaluation.entity").Evaluation>;
    getPending(req: any): Promise<import("../journals/entities/journal.entity").Journal[]>;
    getWeeklyAnalytics(req: any): Promise<{
        totalEvaluations: number;
        deepInquiryRate: number;
        fullProposalRate: number;
        persistenceRate: number;
    }>;
}
