import { ConfigService } from '@nestjs/config';
import { Strategy } from 'passport-jwt';
import { Role } from 'src/common/enums/role.enum';
declare const JwtStrategy_base: new (...args: any[]) => Strategy;
export declare class JwtStrategy extends JwtStrategy_base {
    constructor(configService: ConfigService);
    validate(payload: {
        sub: string;
        username: string;
        role: Role;
        unitId: string;
        unitName?: string;
        fullName: string;
    }): {
        id: string;
        username: string;
        role: Role;
        unitId: string;
        unitName: string;
        fullName: string;
    };
}
export {};
