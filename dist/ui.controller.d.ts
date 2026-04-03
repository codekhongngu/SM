import { Response } from 'express';
export declare class UiController {
    private resolvePublicFile;
    getIndex(res: Response): void | Response<any, Record<string, any>>;
    getEmployee(res: Response): void | Response<any, Record<string, any>>;
    getManager(res: Response): void | Response<any, Record<string, any>>;
    getCatalog(res: Response): void | Response<any, Record<string, any>>;
    getEmployees(res: Response): void | Response<any, Record<string, any>>;
    getStyles(res: Response): void | Response<any, Record<string, any>>;
}
