import { Controller, Get, Post, Delete, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CacheService } from '../services/cache.service';
import { FitbitApiService } from '../services/fitbit-api.service';

@ApiTags('Fitbit Integration')
@Controller('fitbit')
export class FitbitController {
  constructor(
    private cacheService: CacheService,
    private fitbitApiService: FitbitApiService,
  ) {}

  @Get('activities')
  @ApiOperation({ summary: 'Get user activities from Fitbit' })
  @ApiResponse({ status: 200, description: 'Activities retrieved successfully' })
  async getActivities(
    @Query('userId') userId: string,
    @Query('date') date?: string,
  ): Promise<any> {
    const user = this.cacheService.getUser(userId);
    
    if (!user || !user.fitbitTokens) {
      throw new Error('Usuário não encontrado ou não conectado ao Fitbit');
    }

    const activities = await this.fitbitApiService.getActivities(
      user.fitbitTokens.accessToken,
      user.fitbitTokens.fitbitUserId,
      date
    );

    return {
      user: { id: user.id, name: user.name, email: user.email },
      activities,
      cachedActivities: user.activities,
    };
  }

  @Get('activity-logs')
  @ApiOperation({ summary: 'Get user activity logs from Fitbit' })
  @ApiResponse({ status: 200, description: 'Activity logs retrieved successfully' })
  async getActivityLogs(
    @Query('userId') userId: string,
    @Query('beforeDate') beforeDate?: string,
    @Query('afterDate') afterDate?: string,
    @Query('limit') limit?: number,
  ): Promise<any> {
    const user = this.cacheService.getUser(userId);
    
    if (!user || !user.fitbitTokens) {
      throw new Error('Usuário não encontrado ou não conectado ao Fitbit');
    }

    const activityLogs = await this.fitbitApiService.getActivityLogs(
      user.fitbitTokens.accessToken,
      user.fitbitTokens.fitbitUserId,
      beforeDate,
      afterDate,
      limit
    );

    return {
      user: { id: user.id, name: user.name, email: user.email },
      activityLogs,
      cachedActivities: user.activities,
    };
  }

  @Get('heart-rate')
  @ApiOperation({ summary: 'Get user heart rate data from Fitbit' })
  @ApiResponse({ status: 200, description: 'Heart rate data retrieved successfully' })
  async getHeartRateData(
    @Query('userId') userId: string,
    @Query('date') date?: string,
  ): Promise<any> {
    const user = this.cacheService.getUser(userId);
    
    if (!user || !user.fitbitTokens) {
      throw new Error('Usuário não encontrado ou não conectado ao Fitbit');
    }

    const heartRateData = await this.fitbitApiService.getHeartRateData(
      user.fitbitTokens.accessToken,
      user.fitbitTokens.fitbitUserId,
      date
    );

    return {
      user: { id: user.id, name: user.name, email: user.email },
      heartRateData,
    };
  }

  @Post('subscriptions/:subscriptionId')
  @ApiOperation({ summary: 'Create Fitbit webhook subscription' })
  @ApiResponse({ status: 201, description: 'Subscription created successfully' })
  async createSubscription(
    @Param('subscriptionId') subscriptionId: string,
    @Query('userId') userId: string,
  ): Promise<any> {
    const user = this.cacheService.getUser(userId);
    
    if (!user || !user.fitbitTokens) {
      throw new Error('Usuário não encontrado ou não conectado ao Fitbit');
    }

    const result = await this.fitbitApiService.createSubscription(
      user.fitbitTokens.accessToken,
      user.fitbitTokens.fitbitUserId,
      subscriptionId
    );

    console.log(`🔔 Subscription criada para usuário ${user.name}: ${subscriptionId}`);

    return {
      user: { id: user.id, name: user.name, email: user.email },
      subscriptionId,
      result,
    };
  }

  @Delete('subscriptions/:subscriptionId')
  @ApiOperation({ summary: 'Delete Fitbit webhook subscription' })
  @ApiResponse({ status: 200, description: 'Subscription deleted successfully' })
  async deleteSubscription(
    @Param('subscriptionId') subscriptionId: string,
    @Query('userId') userId: string,
  ): Promise<any> {
    const user = this.cacheService.getUser(userId);
    
    if (!user || !user.fitbitTokens) {
      throw new Error('Usuário não encontrado ou não conectado ao Fitbit');
    }

    const result = await this.fitbitApiService.deleteSubscription(
      user.fitbitTokens.accessToken,
      user.fitbitTokens.fitbitUserId,
      subscriptionId
    );

    console.log(`🗑️ Subscription deletada para usuário ${user.name}: ${subscriptionId}`);

    return {
      user: { id: user.id, name: user.name, email: user.email },
      subscriptionId,
      result,
    };
  }
}