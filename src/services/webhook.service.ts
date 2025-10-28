import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CacheService } from './cache.service';
import { FitbitApiService } from './fitbit-api.service';

@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);

  constructor(
    private configService: ConfigService,
    private cacheService: CacheService,
    private fitbitApiService: FitbitApiService,
  ) {}

  async processWebhook(payload: any): Promise<void> {
    try {
      console.log(`🔔 Webhook recebido:`, {
        subscriptionId: payload.subscriptionId,
        ownerId: payload.ownerId,
        eventType: payload.eventType,
        dateTime: payload.dateTime,
        collectionType: payload.collectionType,
        resourcePath: payload.resourcePath,
      });

      // Encontrar usuário pelo Fitbit ID
      const user = this.cacheService.getUserByFitbitId(payload.ownerId);
      
      if (!user || !user.fitbitTokens) {
        console.log(`⚠️ Usuário não encontrado para Fitbit ID: ${payload.ownerId}`);
        return;
      }

      console.log(`👤 Usuário encontrado: ${user.name} (${user.email})`);

      // Sincronizar dados baseado no tipo de evento
      switch (payload.eventType) {
        case 'activities':
          await this.syncActivities(user);
          break;
        case 'body':
          console.log(`📊 Evento de dados corporais recebido para ${user.name}`);
          break;
        case 'sleep':
          console.log(`😴 Evento de sono recebido para ${user.name}`);
          break;
        default:
          console.log(`❓ Tipo de evento não reconhecido: ${payload.eventType}`);
      }

    } catch (error) {
      console.error(`❌ Erro ao processar webhook:`, error.message);
    }
  }

  private async syncActivities(user: any): Promise<void> {
    try {
      console.log(`🔄 Sincronizando atividades para ${user.name}...`);

      // Buscar atividades de hoje
      const today = new Date().toISOString().split('T')[0];
      const activitiesData = await this.fitbitApiService.getActivities(
        user.fitbitTokens.accessToken,
        user.fitbitTokens.fitbitUserId,
        today
      );

      // Buscar logs de atividade recentes (últimas 24h)
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      const activityLogs = await this.fitbitApiService.getActivityLogs(
        user.fitbitTokens.accessToken,
        user.fitbitTokens.fitbitUserId,
        undefined,
        yesterday,
        50
      );

      // Processar atividades do resumo do dia
      if (activitiesData.summary?.activities) {
        for (const activity of activitiesData.summary.activities) {
          const activityData = {
            id: `summary_${activity.activityId}`,
            activityName: activity.name,
            activityType: activity.activityTypeId?.toString(),
            calories: activity.calories || 0,
            duration: activity.duration ? activity.duration / 60000 : 0, // ms para minutos
            distance: activity.distance || null,
            startTime: new Date(activity.startTime),
            endTime: new Date(activity.startTime + (activity.duration || 0)),
            source: 'summary',
            syncedAt: new Date(),
          };

          this.cacheService.addActivity(user.id, activityData);
        }
      }

      // Processar logs de atividade
      if (activityLogs.activities) {
        for (const activity of activityLogs.activities) {
          const activityData = {
            id: `log_${activity.logId}`,
            activityName: activity.activityName,
            activityType: activity.activityTypeId?.toString(),
            calories: activity.calories || 0,
            duration: activity.duration ? activity.duration / 60000 : 0, // ms para minutos
            distance: activity.distance || null,
            averageHeartRate: activity.averageHeartRate || null,
            maxHeartRate: activity.maxHeartRate || null,
            startTime: new Date(activity.startTime),
            endTime: new Date(activity.startTime + (activity.duration || 0)),
            source: 'log',
            syncedAt: new Date(),
          };

          this.cacheService.addActivity(user.id, activityData);
        }
      }

      console.log(`✅ Sincronização concluída para ${user.name}. Total de atividades: ${user.activities.length}`);

    } catch (error) {
      console.error(`❌ Erro ao sincronizar atividades para ${user.name}:`, error.message);
    }
  }

  async verifyWebhook(verificationCode: string): Promise<boolean> {
    const expectedCode = 'db7d331b5e22cc97c7a9fa5553390f9305ea06e0a5ec72e7cd8a2be11de99eca';
    const isValid = verificationCode === expectedCode;
    
    console.log({verificationCode});
    console.log({expectedCode});
    console.log({isValid})
    return isValid;
  }
}