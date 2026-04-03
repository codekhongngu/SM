import { Evaluation } from 'src/evaluations/entities/evaluation.entity';
import { Journal } from 'src/journals/entities/journal.entity';
import { Role } from 'src/common/enums/role.enum';
import { Unit } from './unit.entity';
export declare class User {
    id: string;
    username: string;
    password: string;
    fullName: string;
    unit: Unit;
    unitId: string;
    role: Role;
    telegramChatId?: string;
    journals: Journal[];
    evaluations: Evaluation[];
}
