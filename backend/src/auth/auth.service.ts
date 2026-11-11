import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UserRole } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('Email já registado');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        phone: dto.phone,
        passwordHash,
        role: dto.role,
      },
    });

    if (dto.role === UserRole.PASSENGER) {
      await this.prisma.passenger.create({
        data: {
          userId: user.id,
          wallet: {
            create: { currency: 'AOA', balance: 0 },
          },
        },
      });
    } else if (dto.role === UserRole.COLLECTOR) {
      await this.prisma.collector.create({
        data: {
          userId: user.id,
          employeeCode: `COL-${user.id.slice(0, 8).toUpperCase()}`,
        },
      });
    }

    return this.signToken(user.id, user.email, user.role);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    if (user.status !== 'ACTIVE') {
      throw new UnauthorizedException('Conta inactiva');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return this.signToken(user.id, user.email, user.role);
  }

  private async signToken(userId: string, email: string, role: UserRole) {
    const payload = { sub: userId, email, role };
    const token = await this.jwt.signAsync(payload);
    return {
      access_token: token,
      user: { id: userId, email, role },
    };
  }
}

