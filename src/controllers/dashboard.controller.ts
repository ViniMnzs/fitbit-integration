import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CacheService } from '../services/cache.service';

@ApiTags('Dashboard')
@Controller('dashboard')
export class DashboardController {
  constructor(private cacheService: CacheService) {}

  @Get('user')
  @ApiOperation({ summary: 'Get user data and activities' })
  @ApiResponse({ status: 200, description: 'User data retrieved successfully' })
  async getUserData(@Query('userId') userId: string): Promise<any> {
    const user = this.cacheService.getUser(userId);
    
    if (!user) {
      throw new Error('Usuário não encontrado');
    }

    console.log(`📊 Dados do usuário ${user.name}:`, {
      totalActivities: user.activities.length,
      lastSync: user.lastSync,
      fitbitConnected: !!user.fitbitTokens,
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        fitbitConnected: !!user.fitbitTokens,
        fitbitUserId: user.fitbitTokens?.fitbitUserId,
        lastSync: user.lastSync,
      },
      activities: user.activities,
      stats: {
        totalActivities: user.activities.length,
        totalCalories: user.activities.reduce((sum, activity) => sum + (activity.calories || 0), 0),
        totalDuration: user.activities.reduce((sum, activity) => sum + (activity.duration || 0), 0),
        totalDistance: user.activities.reduce((sum, activity) => sum + (activity.distance || 0), 0),
      },
    };
  }

  @Get('users')
  @ApiOperation({ summary: 'Get all users data' })
  @ApiResponse({ status: 200, description: 'Users data retrieved successfully' })
  async getAllUsers(): Promise<any> {
    const users = this.cacheService.getAllUsers();
    
    console.log(`👥 Total de usuários: ${users.length}`);
    
    return {
      totalUsers: users.length,
      users: users.map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        fitbitConnected: !!user.fitbitTokens,
        totalActivities: user.activities.length,
        lastSync: user.lastSync,
      })),
    };
  }

  @Get('activities')
  @ApiOperation({ summary: 'Get all activities from all users' })
  @ApiResponse({ status: 200, description: 'Activities retrieved successfully' })
  async getAllActivities(): Promise<any> {
    const users = this.cacheService.getAllUsers();
    const allActivities = users.flatMap(user => 
      user.activities.map(activity => ({
        ...activity,
        userName: user.name,
        userEmail: user.email,
      }))
    );

    console.log(`🏃 Total de atividades: ${allActivities.length}`);

    return {
      totalActivities: allActivities.length,
      activities: allActivities.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()),
    };
  }
}
