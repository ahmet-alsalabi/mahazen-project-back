// Response wrapper helpers
export { Messages } from './messages.enum';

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

export function wrapResponse<T>(data: T, message?: string): ApiResponse<T> {
  return {
    success: true,
    data,
    message,
  };
}

export function formatSingle<T>(data: T, basePath: string): { item: T; path: string } {
  return {
    item: data,
    path: basePath,
  };
}

export function formatList<T>(
  data: T[],
  basePath: string,
  total?: number,
  page?: number,
  limit?: number,
): { items: T[]; total: number; page?: number; limit?: number; path: string } {
  return {
    items: data,
    total: total ?? data.length,
    page,
    limit,
    path: basePath,
  };
}

export function paginationParams(page?: number, limit?: number) {
  const take = limit ?? 20;
  const skip = page ? (page - 1) * take : 0;
  return { skip, take };
}
