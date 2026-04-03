import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { AuthService } from './auth.service';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(registerDto: RegisterDto): Promise<{
        accessToken: string;
        user: {
            sub: string;
            username: string;
            role: import("../common/enums/role.enum").Role;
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
            role: import("../common/enums/role.enum").Role;
            unitId: string;
            unitName: string;
            fullName: string;
        };
    }>;
}
