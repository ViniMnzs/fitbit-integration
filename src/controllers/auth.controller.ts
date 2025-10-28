import { Controller, Post, Body, Get, Query, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import type { Response } from 'express';
import { CacheService } from '../services/cache.service';
import { FitbitAuthService } from '../services/fitbit-auth.service';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(
    private cacheService: CacheService,
    private fitbitAuthService: FitbitAuthService,
  ) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, description: 'User created successfully' })
  async register(@Body() createUserDto: { email: string; name: string }): Promise<any> {
    const userId = `user_${Date.now()}`;
    
    this.cacheService.setUser(userId, {
      id: userId,
      email: createUserDto.email,
      name: createUserDto.name,
      activities: [],
      lastSync: new Date(),
    });

    console.log(`👤 Novo usuário registrado: ${createUserDto.name} (${createUserDto.email})`);
    
    return {
      userId,
      email: createUserDto.email,
      name: createUserDto.name,
      message: 'Usuário registrado com sucesso!',
    };
  }

  @Post('login')
  @ApiOperation({ summary: 'Login user' })
  @ApiResponse({ status: 200, description: 'Login successful' })
  async login(@Body() loginDto: { email: string }): Promise<any> {
    // Simular login - em produção, validaria credenciais
    const users = this.cacheService.getAllUsers();
    const user = users.find(u => u.email === loginDto.email);
    
    if (!user) {
      throw new Error('Usuário não encontrado');
    }

    console.log(`🔐 Login realizado: ${user.name} (${user.email})`);
    
    return {
      userId: user.id,
      email: user.email,
      name: user.name,
      message: 'Login realizado com sucesso!',
    };
  }

  @Get('fitbit/authorize')
  @ApiOperation({ summary: 'Get Fitbit authorization URL' })
  @ApiResponse({ status: 200, description: 'Authorization URL generated' })
  async getFitbitAuthUrl(@Query('userId') userId: string): Promise<{ authUrl: string }> {
    const authUrl = this.fitbitAuthService.generateAuthUrl(userId);
    return { authUrl };
  }

  @Get('fitbit/callback')
  @ApiOperation({ summary: 'Handle Fitbit OAuth callback' })
  @ApiResponse({ status: 200, description: 'Authorization successful' })
  async handleFitbitCallback(
    @Query() query: { code: string; state: string },
    @Res() res: Response,
  ): Promise<void> {
    try {
      console.log(`🔄 Processando callback do Fitbit para usuário ${query.state}...`);
      
      const tokenData = await this.fitbitAuthService.exchangeCodeForToken(query.code, query.state);
      
      // Salvar tokens no cache
      this.cacheService.setUser(query.state, {
        fitbitTokens: {
          accessToken: tokenData.access_token,
          refreshToken: tokenData.refresh_token,
          fitbitUserId: tokenData.user_id,
          expiresAt: new Date(Date.now() + (tokenData.expires_in * 1000)),
        },
      });

      console.log(`✅ Integração Fitbit configurada com sucesso para usuário ${query.state}`);
      
      // Redirecionar para o frontend
      res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard?fitbit=connected`);
    } catch (error) {
      console.error(`❌ Erro no callback do Fitbit:`, error.message);
      res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard?fitbit=error`);
    }
  }
}