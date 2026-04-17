import { AuthService } from './auth.service';
import { RegisterDto, LoginDto } from './dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(registerDto: RegisterDto): Promise<import("../../common").ApiResponse<{
        user: {
            name: string;
            createdAt: Date;
            id: number;
            email: string;
            role: import("@prisma/client").$Enums.Role;
        };
        token: string;
    }>>;
    login(loginDto: LoginDto): Promise<import("../../common").ApiResponse<{
        user: {
            id: number;
            email: string;
            name: string;
            role: import("@prisma/client").$Enums.Role;
        };
        token: string;
    }>>;
}
