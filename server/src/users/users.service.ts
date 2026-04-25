import { Injectable } from '@nestjs/common';
import { getSupabaseClient } from '../storage/database/supabase-client';
import * as bcrypt from 'bcrypt';

export interface RegisterDto {
  username: string;
  password: string;
  email?: string;
}

export interface UserInfo {
  id: string;
  username: string;
  email?: string;
  created_at: string;
}

@Injectable()
export class UsersService {
  private readonly SALT_ROUNDS = 10;

  async register(dto: RegisterDto): Promise<UserInfo> {
    const client = getSupabaseClient();

    // 检查用户名是否已存在
    const { data: existingUser, error: checkError } = await client
      .from('users')
      .select('id')
      .eq('username', dto.username)
      .maybeSingle();

    if (checkError) {
      throw new Error(`检查用户失败: ${checkError.message}`);
    }

    if (existingUser) {
      throw new Error('用户名已存在');
    }

    // 加密密码
    const hashedPassword = await bcrypt.hash(dto.password, this.SALT_ROUNDS);

    // 创建用户
    const { data, error } = await client
      .from('users')
      .insert({
        username: dto.username,
        password: hashedPassword,
        email: dto.email || null,
      })
      .select('id, username, email, created_at')
      .single();

    if (error) {
      throw new Error(`注册失败: ${error.message}`);
    }

    return data as UserInfo;
  }

  async findByUsername(username: string): Promise<UserInfo | null> {
    const client = getSupabaseClient();

    const { data, error } = await client
      .from('users')
      .select('id, username, email, created_at')
      .eq('username', username)
      .maybeSingle();

    if (error) {
      throw new Error(`查询用户失败: ${error.message}`);
    }

    return data as UserInfo | null;
  }

  async findById(id: string): Promise<UserInfo | null> {
    const client = getSupabaseClient();

    const { data, error } = await client
      .from('users')
      .select('id, username, email, created_at')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      throw new Error(`查询用户失败: ${error.message}`);
    }

    return data as UserInfo | null;
  }
}
