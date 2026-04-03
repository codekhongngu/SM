import { Evaluation } from 'src/evaluations/entities/evaluation.entity';
import { User } from 'src/users/entities/user.entity';
import { JournalHighIncomeEform } from './journal-high-income-eform.entity';
export declare class Journal {
    id: string;
    user: User;
    userId: string;
    reportDate: string;
    createdAt: Date;
    avoidance: string;
    selfLimit: string;
    earlyStop: string;
    blaming: string;
    standardsKept: {
        deepInquiry: boolean;
        fullConsult: boolean;
        persistence: boolean;
    };
    standardsKeptText: string;
    backslideSigns: string;
    solution: string;
    awarenessSubmittedAt?: Date;
    standardsSubmittedAt?: Date;
    awarenessUpdateCount: number;
    standardsUpdateCount: number;
    evaluation: Evaluation;
    highIncomeEform: JournalHighIncomeEform;
}
