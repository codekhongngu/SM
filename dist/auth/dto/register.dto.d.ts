import { Role } from 'src/common/enums/role.enum';
export declare class RegisterDto {
    username: string;
    password: string;
    fullName: string;
    unitId: string;
    role?: Role;
    telegramChatId?: string;
}
