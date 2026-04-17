"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.wrapResponse = wrapResponse;
exports.formatSingle = formatSingle;
exports.formatList = formatList;
exports.paginationParams = paginationParams;
function wrapResponse(data, message) {
    return {
        success: true,
        data,
        message,
    };
}
function formatSingle(data, basePath) {
    return {
        item: data,
        path: basePath,
    };
}
function formatList(data, basePath, total, page, limit) {
    return {
        items: data,
        total: total ?? data.length,
        page,
        limit,
        path: basePath,
    };
}
function paginationParams(page, limit) {
    const take = limit ?? 20;
    const skip = page ? (page - 1) * take : 0;
    return { skip, take };
}
//# sourceMappingURL=index.js.map