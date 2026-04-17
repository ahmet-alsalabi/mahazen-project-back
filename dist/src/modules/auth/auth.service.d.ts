import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { RegisterDto, LoginDto } from './dto';
export declare class AuthService {
    private prisma;
    private jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    register(dto: RegisterDto): Promise<import("../../common").ApiResponse<{
        user: {
            name: string;
            createdAt: Date;
            id: number;
            email: string;
            role: import("@prisma/client").$Enums.Role;
        };
        token: string;
    }>>;
    login(dto: LoginDto): Promise<import("../../common").ApiResponse<{
        user: {
            id: number;
            email: string;
            name: string;
            role: import("@prisma/client").$Enums.Role;
        };
        token: string;
    }>>;
    getProfile(userId: number): Promise<import("../../common").ApiResponse<{
        name: string;
        createdAt: Date;
        id: number;
        email: string;
        role: import("@prisma/client").$Enums.Role;
    } | null>>;
    private generateToken;
    validateUser(userId: number): Promise<{
        name: string;
        id: number;
        email: string;
        role: import("@prisma/client").$Enums.Role;
    } | null>;
}
