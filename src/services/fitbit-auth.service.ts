import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class FitbitAuthService {
  private readonly fitbitConfig;

  constructor(private configService: ConfigService) {
    this.fitbitConfig = {
      clientId: this.configService.get<string>('FITBIT_CLIENT_ID'),
      clientSecret: this.configService.get<string>('FITBIT_CLIENT_SECRET'),
      redirectUri: this.configService.get<string>('FITBIT_REDIRECT_URI'),
    };
  }

  generateAuthUrl(userId: string): string {
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: this.fitbitConfig.clientId,
      redirect_uri: this.fitbitConfig.redirectUri,
      scope: 'activity heartrate location nutrition profile settings sleep social weight',
      state: userId,
    });

    const authUrl = `https://www.fitbit.com/oauth2/authorize?${params.toString()}`;
    console.log(`🔗 URL de autorização gerada para usuário ${userId}:`, authUrl);
    return authUrl;
  }

  async exchangeCodeForToken(code: string, userId: string): Promise<any> {
    try {
      console.log(`🔄 Trocando código por token para usuário ${userId}...`);
      
      const response = await axios.post('https://api.fitbit.com/oauth2/token', {
        client_id: this.fitbitConfig.clientId,
        grant_type: 'authorization_code',
        redirect_uri: this.fitbitConfig.redirectUri,
        code,
      }, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': `Basic ${Buffer.from(`${this.fitbitConfig.clientId}:${this.fitbitConfig.clientSecret}`).toString('base64')}`,
        },
      });

      const tokenData = response.data;
      console.log(`✅ Token obtido com sucesso para usuário ${userId}:`, {
        accessToken: tokenData.access_token?.substring(0, 20) + '...',
        expiresIn: tokenData.expires_in,
        scope: tokenData.scope,
        fitbitUserId: tokenData.user_id,
      });

      return tokenData;
    } catch (error) {
      console.error(`❌ Erro ao trocar código por token:`, error.response?.data || error.message);
      throw new Error('Failed to exchange code for token');
    }
  }

  async refreshToken(refreshToken: string): Promise<any> {
    try {
      console.log(`🔄 Renovando token...`);
      
      const response = await axios.post('https://api.fitbit.com/oauth2/token', {
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
      }, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': `Basic ${Buffer.from(`${this.fitbitConfig.clientId}:${this.fitbitConfig.clientSecret}`).toString('base64')}`,
        },
      });

      const tokenData = response.data;
      console.log(`✅ Token renovado com sucesso`);
      return tokenData;
    } catch (error) {
      console.error(`❌ Erro ao renovar token:`, error.response?.data || error.message);
      throw new Error('Failed to refresh token');
    }
  }
}