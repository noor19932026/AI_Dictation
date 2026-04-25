import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { UsersService, RegisterDto } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('register')
  @HttpCode(HttpStatus.OK)
  async register(@Body() dto: RegisterDto) {
    try {
      const user = await this.usersService.register(dto);
      return {
        code: 200,
        msg: '注册成功',
        data: user,
      };
    } catch (error: any) {
      return {
        code: 400,
        msg: error.message || '注册失败',
        data: null,
      };
    }
  }
}
