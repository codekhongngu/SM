import { Journal } from 'src/journals/entities/journal.entity';
import { User } from 'src/users/entities/user.entity';
export declare class Evaluation {
    id: string;
    journal: Journal;
    journalId: string;
    manager: User;
    managerId: string;
    deepInquiryStatus: boolean;
    fullProposalStatus: boolean;
    persistenceStatus: boolean;
    deepInquiryNote?: string;
    fullProposalNote?: string;
    persistenceNote?: string;
    awarenessReviewed: boolean;
    awarenessDeepInquiryStatus: boolean;
    awarenessFullProposalStatus: boolean;
    awarenessPersistenceStatus: boolean;
    awarenessDeepInquiryNote?: string;
    awarenessFullProposalNote?: string;
    awarenessPersistenceNote?: string;
    standardsReviewed: boolean;
    awarenessManagerNote?: string;
    standardsManagerNote?: string;
    createdAt: Date;
}
