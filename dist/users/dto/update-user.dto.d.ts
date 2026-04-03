import { Role } from 'src/common/enums/role.enum';
export declare class UpdateUserDto {
    username?: string;
    fullName?: string;
    unitId?: string;
    role?: Role;
    telegramChatId?: string;
}
