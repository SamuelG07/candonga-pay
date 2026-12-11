import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailerService {
  private logger = new Logger(MailerService.name);
  private transporterPromise: Promise<nodemailer.Transporter> | null = null;

  private async getTransporter(): Promise<nodemailer.Transporter> {
    if (this.transporterPromise) return this.transporterPromise;

    this.transporterPromise = (async () => {
      // Modo 1: SMTP real (Gmail, Outlook, etc.) — configurar no .env
      if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
        this.logger.log(`Usando SMTP real: ${process.env.SMTP_HOST}`);
        return nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT ?? '587', 10),
          secure: process.env.SMTP_SECURE === 'true',
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        });
      }

      // Modo 2: Ethereal (sandbox de teste — mostra emails num URL web)
      const testAccount = await nodemailer.createTestAccount();
      this.logger.log('📧 Ethereal Email configurado');
      this.logger.log(`   User: ${testAccount.user}`);
      this.logger.log(`   Pass: ${testAccount.pass}`);
      this.logger.log('   Ver emails em: https://ethereal.email/login');
      return nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: { user: testAccount.user, pass: testAccount.pass },
      });
    })();

    return this.transporterPromise;
  }

  async sendResetCode(to: string, name: string, code: string): Promise<void> {
    const transporter = await this.getTransporter();

    const html = `
<!DOCTYPE html>
<html>
<body style="font-family: -apple-system, system-ui, sans-serif; background: #f8fafc; padding: 40px 0; margin: 0;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr><td align="center">
      <table width="500" cellpadding="0" cellspacing="0" style="background: white; border-radius: 16px; padding: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
        <tr><td align="center" style="padding-bottom: 24px;">
          <div style="width: 56px; height: 56px; border-radius: 14px; background: linear-gradient(135deg, #dc2626, #f97316); color: white; font-size: 28px; font-weight: 800; line-height: 56px; display: inline-block; text-align: center;">C</div>
          <h1 style="margin: 16px 0 0; font-size: 22px; color: #0f172a;">Candonga Pay</h1>
        </td></tr>
        <tr><td>
          <h2 style="font-size: 18px; color: #0f172a; margin: 0 0 12px;">Olá, ${name}</h2>
          <p style="color: #475569; line-height: 1.6; margin: 0 0 20px; font-size: 14px;">
            Recebemos um pedido para redefinir a password da tua conta. Usa o código abaixo no site:
          </p>
          <div style="background: #fef2f2; border: 2px dashed #fecaca; border-radius: 12px; padding: 24px; text-align: center; margin: 0 0 20px;">
            <div style="font-size: 38px; font-weight: 800; letter-spacing: 10px; color: #dc2626; font-family: 'Courier New', monospace;">${code}</div>
          </div>
          <p style="color: #475569; font-size: 13px; line-height: 1.6; margin: 0 0 8px;">
            Este código expira em <strong>15 minutos</strong>.
          </p>
          <p style="color: #64748b; font-size: 13px; line-height: 1.6; margin: 0;">
            Se não pediste esta alteração, ignora este email — a tua password continua segura.
          </p>
        </td></tr>
        <tr><td style="padding-top: 24px; border-top: 1px solid #e2e8f0; text-align: center;">
          <p style="color: #94a3b8; font-size: 11px; margin: 0;">© 2026 Candonga Pay · Luanda, Angola</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

    const info = await transporter.sendMail({
      from: '"Candonga Pay" <noreply@candonga.ao>',
      to,
      subject: 'Candonga Pay — Código de recuperação',
      text: `Olá ${name}, o teu código de recuperação é: ${code}. Expira em 15 minutos.`,
      html,
    });

    const preview = nodemailer.getTestMessageUrl(info);
    if (preview) {
      this.logger.log(`📧 Email enviado · ver em: ${preview}`);
      console.log('\n═══════════════════════════════════════════════════════════');
      console.log('  📧 VER EMAIL (Ethereal):', preview);
      console.log('═══════════════════════════════════════════════════════════\n');
    }
  }
}
