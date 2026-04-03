import { Evaluation } from 'src/evaluations/entities/evaluation.entity';
import { Journal } from 'src/journals/entities/journal.entity';
import { Unit } from 'src/users/entities/unit.entity';
import { User } from 'src/users/entities/user.entity';
import { Repository } from 'typeorm';
export declare class DashboardService {
    private readonly journalsRepository;
    private readonly evaluationsRepository;
    private readonly usersRepository;
    private readonly unitsRepository;
    constructor(journalsRepository: Repository<Journal>, evaluationsRepository: Repository<Evaluation>, usersRepository: Repository<User>, unitsRepository: Repository<Unit>);
    private getPeriodDays;
    private getStartDate;
    private getWeekStart;
    private dateKey;
    getMetrics(): Promise<{
        totalJournals: number;
        compliedCount: number;
        declinedCount: number;
        complianceRate: number;
        declineRate: number;
    }>;
    getBehaviorAnalytics(currentUser: any, filters: {
        period?: string;
        unitId?: string;
    }): Promise<{
        filters: {
            period: string;
            unitId: any;
        };
        kpis: {
            totalEmployees: number;
            complianceRate: number;
            averagePassRate: number;
        };
        charts: {
            barData: {
                skill: string;
                daThucHien: number;
                chuaThucHien: number;
            }[];
            radarData: {
                metric: string;
                value: number;
            }[];
            lineData: {
                week: string;
                value: number;
            }[];
        };
        topReasons: {
            text: string;
            count: number;
        }[];
        unitOptions: {
            id: string;
            code: string;
            name: string;
        }[];
        unitComparison: {
            unitId: string;
            unitName: string;
            deepInquiryRate: number;
            fullProposalRate: number;
            persistenceRate: number;
        }[];
        scope: string;
    }>;
}
