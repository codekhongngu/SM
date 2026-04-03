import { Repository } from 'typeorm';
import { Unit } from './entities/unit.entity';
import { User } from './entities/user.entity';
export declare class UsersService {
    private readonly usersRepository;
    private readonly unitsRepository;
    constructor(usersRepository: Repository<User>, unitsRepository: Repository<Unit>);
    findByUsername(username: string): Promise<User>;
    findById(id: string): Promise<User>;
    getList(): Promise<User[]>;
    create(data: Partial<User>): Promise<User>;
    findManagerByUnitId(unitId: string): Promise<User>;
    findUnitById(id: string): Promise<Unit>;
    findUnitByCode(code: string): Promise<Unit>;
    getUnits(): Promise<Unit[]>;
    createUnit(data: Partial<Unit>): Promise<Unit>;
    saveUnit(unit: Unit): Promise<Unit>;
    countUsersByUnitId(unitId: string): Promise<number>;
    countChildUnits(parentUnitId: string): Promise<number>;
    removeUnit(unit: Unit): Promise<Unit>;
    save(user: User): Promise<User>;
}
