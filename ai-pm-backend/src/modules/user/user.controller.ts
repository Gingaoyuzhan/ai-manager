import { Controller, Get, Put, Body, UseGuards, Request } from '@nestjs/common';
import { UserService } from './user.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ApiResponse } from '../../common/dto/api-response.dto';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('me')
  async getMe(@Request() req) {
    const user = await this.userService.findById(req.user.sub);
    const { password, ...result } = user;
    return ApiResponse.success(result);
  }

  @Put('me')
  async updateMe(@Request() req, @Body() updateData: { nickname?: string; avatar?: string }) {
    const user = await this.userService.updateProfile(req.user.sub, updateData);
    const { password, ...result } = user;
    return ApiResponse.success(result, '更新成功');
  }
}
