export interface ApiResponse<T> {
    success: boolean;
    data: T;
    message?: string;
    meta?: {
        path?: string;
        total?: number;
        page?: number;
        limit?: number;
    };
}
export declare function wrapResponse<T>(data: T, message?: string): ApiResponse<T>;
export declare function formatSingle<T>(data: T, basePath: string): {
    item: T;
    path: string;
};
export declare function formatList<T>(data: T[], basePath: string, total?: number, page?: number, limit?: number): {
    items: T[];
    total: number;
    page?: number;
    limit?: number;
    path: string;
};
export declare function paginationParams(page?: number, limit?: number): {
    skip: number;
    take: number;
};
