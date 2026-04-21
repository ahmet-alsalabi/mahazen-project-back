import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Role } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthLoginDto, SetupDto } from './dto';
import { wrapResponse } from '../../common';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async isSetupRequired(): Promise<boolean> {
    const adminCount = await this.prisma.user.count({ where: { role: 'ADMIN' } });
    return adminCount === 0;
  }

  async register(dto: SetupDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException('البريد الإلكتروني مستخدم بالفعل');

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const isFirstUser = (await this.prisma.user.count()) === 0;
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        password: hashedPassword,
        name: dto.name,
        role: isFirstUser ? Role.ADMIN : Role.USER,
      },
      select: { id: true, email: true, name: true, role: true },
    });

    return wrapResponse(user, 'تم إنشاء الحساب بنجاح');
  }

  async setupFirstAdmin(dto: SetupDto) {
    if (!(await this.isSetupRequired())) throw new ConflictException('تم الإعداد مسبقاً');

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: { email: dto.email, password: hashedPassword, name: dto.name, role: 'ADMIN' },
      select: { id: true, email: true, name: true, role: true },
    });

    return wrapResponse(user, 'تم إنشاء حساب المدير بنجاح');
  }

  async validateUser(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new UnauthorizedException('البريد الإلكتروني أو كلمة المرور غير صحيحة');

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new UnauthorizedException('البريد الإلكتروني أو كلمة المرور غير صحيحة');

    if (!user.isActive) throw new ForbiddenException('الحساب معطل، تواصل مع المدير');
    return user;
  }

  async login(dto: AuthLoginDto) {
    const user = await this.validateUser(dto.email, dto.password);
    const token = this.jwtService.sign({ sub: user.id, email: user.email });

    return {
      message: 'تم تسجيل الدخول بنجاح',
      accessToken: token,
      userId: user.id,
    };
  }

  async getCurrentUser(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, role: true, isActive: true },
    });

    if (!user) throw new NotFoundException('المستخدم غير موجود');
    return user;
  }
}
