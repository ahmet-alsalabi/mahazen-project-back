"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
let PrismaExceptionFilter = class PrismaExceptionFilter {
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        let status = common_1.HttpStatus.BAD_REQUEST;
        let message = 'Database error occurred';
        switch (exception.code) {
            case 'P2000':
                message = 'Input value is too long for this field.';
                break;
            case 'P2002':
                message =
                    'Duplicate value detected. A record with this value already exists.';
                break;
            case 'P2003':
                message = 'Foreign key constraint failed.';
                break;
            case 'P2004':
                message = 'A constraint validation failed in the database.';
                break;
            case 'P2005':
                message = 'Invalid value for a database field.';
                break;
            case 'P2006':
                message = 'Invalid value stored in database.';
                break;
            case 'P2011':
                message = 'Null constraint violation on non-null field.';
                break;
            case 'P2014':
                message = 'Relation violation. Check your relational logic.';
                break;
            case 'P2025':
                status = common_1.HttpStatus.NOT_FOUND;
                message = 'Record not found.';
                break;
            default:
                status = common_1.HttpStatus.INTERNAL_SERVER_ERROR;
                message = 'Unexpected database error.';
                break;
        }
        response.status(status).json({
            statusCode: status,
            path: request.url,
            message,
            errorCode: exception.code,
            timestamp: new Date().toISOString(),
        });
    }
};
exports.PrismaExceptionFilter = PrismaExceptionFilter;
exports.PrismaExceptionFilter = PrismaExceptionFilter = __decorate([
    (0, common_1.Catch)(client_1.Prisma.PrismaClientKnownRequestError)
], PrismaExceptionFilter);
//# sourceMappingURL=prisma-exception.filter.js.map