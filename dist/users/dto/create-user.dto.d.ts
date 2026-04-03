import { Role } from 'src/common/enums/role.enum';
export declare class CreateUserDto {
    username: string;
    password: string;
    fullName: string;
    unitId: string;
    role: Role;
    telegramChatId?: string;
}
