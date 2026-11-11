import { Controller, Get, Param, Patch, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private n: NotificationsService) {}

  @Get('me')
  list(@Req() req: any, @Query('limit') limit?: string) {
    return this.n.list(req.user.id, limit ? parseInt(limit, 10) : 50);
  }

  @Get('unread-count')
  unread(@Req() req: any) {
    return this.n.unreadCount(req.user.id);
  }

  @Patch('read-all')
  markAll(@Req() req: any) {
    return this.n.markAllRead(req.user.id);
  }

  @Patch(':id/read')
  markRead(@Req() req: any, @Param('id') id: string) {
    return this.n.markRead(req.user.id, id);
  }
}
