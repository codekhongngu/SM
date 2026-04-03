import { DashboardService } from './dashboard.service';
export declare class DashboardController {
    private readonly dashboardService;
    constructor(dashboardService: DashboardService);
    getMetrics(): Promise<{
        totalJournals: number;
        compliedCount: number;
        declinedCount: number;
        complianceRate: number;
        declineRate: number;
    }>;
    getBehaviorAnalytics(req: any, period?: string, unitId?: string): Promise<{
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
