import { JwtService } from '@nestjs/jwt';
import { Role } from 'src/common/enums/role.enum';
import { UsersService } from 'src/users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
export declare class AuthService {
    private readonly usersService;
    private readonly jwtService;
    constructor(usersService: UsersService, jwtService: JwtService);
    register(registerDto: RegisterDto): Promise<{
        accessToken: string;
        user: {
            sub: string;
            username: string;
            role: Role;
            unitId: string;
            unitName: string;
            fullName: string;
        };
    }>;
    login(loginDto: LoginDto): Promise<{
        accessToken: string;
        user: {
            sub: string;
            username: string;
            role: Role;
            unitId: string;
            unitName: string;
            fullName: string;
        };
    }>;
    private buildAuthResponse;
}
