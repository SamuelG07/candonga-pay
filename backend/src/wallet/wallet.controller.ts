import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { WalletService } from './wallet.service';
import { TopupDto } from './dto/topup.dto';

@Controller('wallet')
@UseGuards(JwtAuthGuard)
export class WalletController {
  constructor(private wallet: WalletService) {}

  @Get('me')
  getMyWallet(@Req() req: any) {
    return this.wallet.getMyWallet(req.user.id);
  }

  @Post('topup')
  topup(@Req() req: any, @Body() dto: TopupDto) {
    return this.wallet.topup(req.user.id, dto);
  }

  @Get('me/transactions')
  getMyTransactions(@Req() req: any) {
    return this.wallet.getMyTransactions(req.user.id);
  }
}
