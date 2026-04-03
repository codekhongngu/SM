import { User } from './user.entity';
export declare class Unit {
    id: string;
    code: string;
    name: string;
    telegramGroupChatId?: string;
    parentUnitId?: string;
    parentUnit?: Unit;
    children: Unit[];
    isActive: boolean;
    users: User[];
}
