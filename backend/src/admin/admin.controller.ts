import { Body, Controller, Get, Param, Patch, Query, Req, UseGuards } from '@nestjs/common';
import { IsEnum } from 'class-validator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole, UserStatus } from '@prisma/client';
import { AdminService } from './admin.service';
import { AuditService } from '../audit/audit.service';

class SetStatusDto {
  @IsEnum(UserStatus) status: UserStatus;
}

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private admin: AdminService, private audit: AuditService) {}

  @Get('reports/financial')
  financial(@Query('from') from?: string, @Query('to') to?: string) {
    return this.admin.financialReport(from, to);
  }

  @Get('reports/area')
  area(@Query('range') range?: 'today' | 'week' | 'month' | 'year') {
    return this.admin.areaReport(range ?? 'month');
  }

  @Get('reports/heatmap')
  heatmap() {
    return this.admin.heatmapReport();
  }

  @Get('reports/top-collectors')
  topCollectors(@Query('limit') limit?: string) {
    return this.admin.topCollectors(limit ? parseInt(limit, 10) : 5);
  }

  @Get('reports/operational')
  operational() {
    return this.admin.operationalReport();
  }

  @Get('users')
  users(@Query('role') role?: UserRole) {
    return this.admin.listUsers(role);
  }

  @Patch('users/:id/status')
  setStatus(@Param('id') id: string, @Body() dto: SetStatusDto, @Req() req: any) {
    return this.admin.setUserStatus(id, dto.status, req.user.id);
  }

  @Get('payments')
  payments() {
    return this.admin.listAllPayments();
  }

  @Get('audit')
  listAudit(
    @Query('action') action?: string,
    @Query('entity') entity?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('limit') limit?: string,
  ) {
    return this.audit.list({
      action,
      entity,
      from,
      to,
      limit: limit ? parseInt(limit, 10) : 200,
    });
  }

  @Get('audit/stats')
  auditStats() {
    return this.audit.stats();
  }
}
