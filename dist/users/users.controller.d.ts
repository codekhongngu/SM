import { Role } from 'src/common/enums/role.enum';
import { ChangePasswordDto } from './dto/change-password.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { CreateUnitDto } from './dto/create-unit.dto';
import { ResetUserPasswordDto } from './dto/reset-user-password.dto';
import { UpdateUnitDto } from './dto/update-unit.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';
import { UpdateUserUnitDto } from './dto/update-user-unit.dto';
import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getList(req: any): Promise<import("./entities/user.entity").User[]>;
    createUser(dto: CreateUserDto): Promise<{
        id: string;
        username: string;
        fullName: string;
        role: Role;
        unitId: string;
    }>;
    updateUser(id: string, dto: UpdateUserDto, req: any): Promise<{
        id: string;
        username: string;
        fullName: string;
        role: Role;
        unitId: string;
        telegramChatId: string;
    }>;
    replaceUser(id: string, dto: UpdateUserDto, req: any): Promise<{
        id: string;
        username: string;
        fullName: string;
        role: Role;
        unitId: string;
        telegramChatId: string;
    }>;
    resetPassword(id: string, dto: ResetUserPasswordDto, req: any): Promise<{
        success: boolean;
    }>;
    changeMyPassword(req: any, dto: ChangePasswordDto): Promise<{
        success: boolean;
    }>;
    getUnits(req: any): Promise<import("./entities/unit.entity").Unit[]>;
    createUnit(dto: CreateUnitDto): Promise<import("./entities/unit.entity").Unit>;
    updateUnit(id: string, dto: UpdateUnitDto): Promise<import("./entities/unit.entity").Unit>;
    deleteUnit(id: string): Promise<{
        success: boolean;
    }>;
    updateRole(id: string, dto: UpdateUserRoleDto, req: any): Promise<import("./entities/user.entity").User>;
    updateUnitForUser(id: string, dto: UpdateUserUnitDto, req: any): Promise<import("./entities/user.entity").User>;
    importExcel(file: any, req: any): Promise<{
        totalRows: number;
        createdCount: number;
        skippedCount: number;
        created: any[];
        skipped: any[];
    }>;
}
