import { Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class FitbitApiService {
  private readonly apiBaseUrl = 'https://api.fitbit.com';

  async getActivities(accessToken: string, fitbitUserId: string, date: string = 'today'): Promise<any> {
    try {
      console.log(`📊 Buscando atividades do Fitbit para usuário ${fitbitUserId} na data ${date}...`);
      
      const response = await axios.get(
        `${this.apiBaseUrl}/1/user/${fitbitUserId}/activities/date/${date}.json`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      console.log(`✅ Atividades obtidas com sucesso:`, {
        summary: response.data.summary,
        activities: response.data.activities?.length || 0,
      });

      return response.data;
    } catch (error) {
      console.error(`❌ Erro ao buscar atividades:`, error.response?.data || error.message);
      throw error;
    }
  }

  async getActivityLogs(accessToken: string, fitbitUserId: string, beforeDate?: string, afterDate?: string, limit: number = 20): Promise<any> {
    try {
      console.log(`📋 Buscando logs de atividade do Fitbit para usuário ${fitbitUserId}...`);
      
      let url = `${this.apiBaseUrl}/1/user/${fitbitUserId}/activities/list.json?limit=${limit}`;
      
      if (beforeDate) {
        url += `&beforeDate=${beforeDate}`;
      }
      
      if (afterDate) {
        url += `&afterDate=${afterDate}`;
      }

      const response = await axios.get(url, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      console.log(`✅ Logs de atividade obtidos:`, {
        activities: response.data.activities?.length || 0,
        pagination: response.data.pagination,
      });

      return response.data;
    } catch (error) {
      console.error(`❌ Erro ao buscar logs de atividade:`, error.response?.data || error.message);
      throw error;
    }
  }

  async getHeartRateData(accessToken: string, fitbitUserId: string, date: string = 'today'): Promise<any> {
    try {
      console.log(`❤️ Buscando dados de frequência cardíaca para usuário ${fitbitUserId} na data ${date}...`);
      
      const response = await axios.get(
        `${this.apiBaseUrl}/1/user/${fitbitUserId}/activities/heart/date/${date}/1d.json`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      console.log(`✅ Dados de frequência cardíaca obtidos:`, {
        restingHeartRate: response.data['activities-heart']?.[0]?.value?.restingHeartRate,
        zones: response.data['activities-heart']?.[0]?.value?.heartRateZones?.length || 0,
      });

      return response.data;
    } catch (error) {
      console.error(`❌ Erro ao buscar dados de frequência cardíaca:`, error.response?.data || error.message);
      throw error;
    }
  }

  async createSubscription(accessToken: string, fitbitUserId: string, subscriptionId: string): Promise<any> {
    try {
      console.log(`🔔 Criando subscription para usuário ${fitbitUserId} com ID ${subscriptionId}...`);
      
      const response = await axios.post(
        `${this.apiBaseUrl}/1/user/${fitbitUserId}/activities/apiSubscriptions/${subscriptionId}.json`,
        {},
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );

      console.log(`✅ Subscription criada com sucesso`);
      return response.data;
    } catch (error) {
      console.error(`❌ Erro ao criar subscription:`, error.response?.data || error.message);
      throw error;
    }
  }

  async deleteSubscription(accessToken: string, fitbitUserId: string, subscriptionId: string): Promise<any> {
    try {
      console.log(`🗑️ Deletando subscription ${subscriptionId} para usuário ${fitbitUserId}...`);
      
      const response = await axios.delete(
        `${this.apiBaseUrl}/1/user/${fitbitUserId}/activities/apiSubscriptions/${subscriptionId}.json`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      console.log(`✅ Subscription deletada com sucesso`);
      return response.data;
    } catch (error) {
      console.error(`❌ Erro ao deletar subscription:`, error.response?.data || error.message);
      throw error;
    }
  }
}