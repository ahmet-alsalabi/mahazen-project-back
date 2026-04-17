import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { AuthModule } from "./modules/auth/auth.module";
import { CustomersModule } from "./modules/customers/customers.module";
import { DepartmentsModule } from "./modules/departments/departments.module";
import { ItemsModule } from "./modules/items/items.module";
import { TransactionsModule } from "./modules/transactions/transactions.module";
import { ReportsModule } from "./modules/reports/reports.module";
import { PrismaModule } from "./prisma/prisma.module";
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";


@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    ItemsModule,
    CustomersModule,
    TransactionsModule,
    DepartmentsModule,
    ReportsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
