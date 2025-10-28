import { Controller, Post, Get, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { WebhookService } from '../services/webhook.service';

@ApiTags('Webhooks')
@Controller('webhooks')
export class WebhookController {
  constructor(private webhookService: WebhookService) {}

  @Get('fitbit')
  @ApiOperation({ summary: 'Verify Fitbit webhook subscription' })
  @ApiResponse({ status: 200, description: 'Webhook verified' })
  async verifyFitbitWebhook(
    @Query('verify') verificationCode: string,
  ): Promise<{ challenge: string }> {
    console.log(`🔔 Webhook Fitbit recebido:`, verificationCode);
    
    const isValid = await this.webhookService.verifyWebhook(verificationCode);
    
    if (!isValid) {
      throw new Error('Invalid verification code');
    }

    console.log(`✅ Webhook verificado com sucesso`);
    return { challenge: verificationCode };
  }

  @Post('fitbit')
  @ApiOperation({ summary: 'Receive Fitbit webhook notifications' })
  @ApiResponse({ status: 200, description: 'Webhook processed successfully' })
  async receiveFitbitWebhook(
    @Body() payload: any,
  ): Promise<{ success: boolean }> {
    try {
      console.log(`🔔 Webhook Fitbit recebido:`, JSON.stringify(payload, null, 2));
      
      await this.webhookService.processWebhook(payload);
      
      console.log(`✅ Webhook processado com sucesso`);
      return { success: true };
    } catch (error) {
      console.error(`❌ Erro ao processar webhook:`, error.message);
      return { success: false };
    }
  }
}