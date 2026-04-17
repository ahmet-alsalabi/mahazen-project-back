export declare enum Role {
    ADMIN = "ADMIN",
    USER = "USER",
    VIEWER = "VIEWER"
}
export declare class RegisterDto {
    email: string;
    password: string;
    name: string;
    role?: Role;
}
export declare class LoginDto {
    email: string;
    password: string;
}
