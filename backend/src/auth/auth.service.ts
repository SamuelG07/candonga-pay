import {
  BadRequestException, ConflictException, Injectable, UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as fs from 'fs';
import * as path from 'path';
import { createHash, randomBytes, randomInt } from 'crypto';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { MailerService } from './mailer.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private mailer: MailerService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email já registado');

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: { name: dto.name, email: dto.email, phone: dto.phone, passwordHash, role: UserRole.PASSENGER },
    });

    await this.prisma.passenger.create({
      data: { userId: user.id, wallet: { create: { currency: 'AOA', balance: 0 } } },
    });

    return this.signToken(user);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('Credenciais inválidas');
    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Credenciais inválidas');
    if (user.status !== 'ACTIVE') throw new UnauthorizedException('Conta inactiva');

    await this.prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    return this.signToken(user);
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { name: dto.name, phone: dto.phone },
      select: { id: true, name: true, email: true, phone: true, role: true, status: true, avatarUrl: true },
    });
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();
    const ok = await bcrypt.compare(dto.currentPassword, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Password actual incorrecta');
    const hash = await bcrypt.hash(dto.newPassword, 10);
    await this.prisma.user.update({ where: { id: userId }, data: { passwordHash: hash } });
    return { message: 'Password alterada com sucesso' };
  }

  async setAvatar(userId: string, file: Express.Multer.File) {
    if (!file) throw new BadRequestException('Ficheiro não recebido');
    const allowed = ['image/png', 'image/jpeg', 'image/webp'];
    if (!allowed.includes(file.mimetype)) throw new BadRequestException('Formato inválido');
    if (file.size > 3 * 1024 * 1024) throw new BadRequestException('A imagem excede 3MB');

    const ext = file.mimetype === 'image/png' ? 'png' : file.mimetype === 'image/webp' ? 'webp' : 'jpg';
    const filename = `${userId}-${randomBytes(6).toString('hex')}.${ext}`;
    const dir = path.join(process.cwd(), 'uploads', 'avatars');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, filename), file.buffer);

    const prev = await this.prisma.user.findUnique({ where: { id: userId }, select: { avatarUrl: true } });
    if (prev?.avatarUrl) {
      const oldPath = path.join(process.cwd(), prev.avatarUrl.replace(/^\//, ''));
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { avatarUrl: `/uploads/avatars/${filename}` },
      select: { id: true, name: true, email: true, role: true, avatarUrl: true },
    });
  }

  async removeAvatar(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { avatarUrl: true } });
    if (user?.avatarUrl) {
      const oldPath = path.join(process.cwd(), user.avatarUrl.replace(/^\//, ''));
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }
    return this.prisma.user.update({
      where: { id: userId },
      data: { avatarUrl: null },
      select: { id: true, name: true, email: true, role: true, avatarUrl: true },
    });
  }

  // ============ PASSWORD RESET (código de 6 dígitos) ============

  async forgotPassword(email: string) {
    const generic = {
      message: 'Se o email estiver registado, receberás um código em breve. Verifica a caixa de entrada e o spam.',
    };

    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) return generic;

    // Código de 6 dígitos (mais fácil de copiar que 64 chars)
    const code = String(randomInt(100000, 1000000));
    const tokenHash = createHash('sha256').update(code).digest('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { resetToken: tokenHash, resetTokenExpires: expiresAt },
    });

    // Enviar email (falha silenciosa — não revelar ao cliente se email existe)
    try {
      await this.mailer.sendResetCode(user.email, user.name, code);
    } catch (err) {
      console.error('Erro ao enviar email:', err);
    }

    // DEV: devolver código na resposta para testes locais
    if (process.env.NODE_ENV !== 'production') {
      return { ...generic, devCode: code };
    }
    return generic;
  }

  async resetPassword(code: string, newPassword: string) {
    const tokenHash = createHash('sha256').update(code).digest('hex');
    const user = await this.prisma.user.findFirst({
      where: { resetToken: tokenHash, resetTokenExpires: { gt: new Date() } },
    });
    if (!user) throw new BadRequestException('Código inválido ou expirado');

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { passwordHash, resetToken: null, resetTokenExpires: null },
    });
    return { message: 'Password alterada com sucesso. Já podes entrar.' };
  }

  private async signToken(user: {
    id: string; name: string; email: string; role: UserRole; avatarUrl?: string | null;
  }) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    const token = await this.jwt.signAsync(payload);
    return {
      access_token: token,
      user: {
        id: user.id, name: user.name, email: user.email, role: user.role,
        avatarUrl: user.avatarUrl ?? null,
      },
    };
  }
}
