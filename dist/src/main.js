"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_exception_filter_1 = require("./common/filter/prisma-exception.filter");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.setGlobalPrefix('api');
    const configService = app.get(config_1.ConfigService);
    const origins = configService.get('CORS_ORIGIN');
    app.enableCors({
        origin: origins
            ? origins.split(',')
            : ['http://localhost:3000', 'http://localhost:3001'],
        credentials: true,
    });
    app.useGlobalFilters(new prisma_exception_filter_1.PrismaExceptionFilter());
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        stopAtFirstError: true,
        transformOptions: {
            enableImplicitConversion: true,
        },
    }));
    const port = process.env.PORT || 4000;
    await app.listen(port);
    console.log(`🚀 Mahazen API running on http://localhost:${port}`);
}
bootstrap();
//# sourceMappingURL=main.js.map