import { Injectable } from '@nestjs/common';

interface UserData {
  id: string;
  email: string;
  name: string;
  fitbitTokens?: {
    accessToken: string;
    refreshToken: string;
    fitbitUserId: string;
    expiresAt: Date;
  };
  activities: any[];
  lastSync: Date;
}

@Injectable()
export class CacheService {
  private users: Map<string, UserData> = new Map();

  setUser(userId: string, userData: Partial<UserData>): void {
    const existing = this.users.get(userId) || {
      id: userId,
      email: '',
      name: '',
      activities: [],
      lastSync: new Date(),
    };

    this.users.set(userId, { ...existing, ...userData });
    console.log(`📝 Cache: Usuário ${userId} atualizado`);
  }

  getUser(userId: string): UserData | undefined {
    return this.users.get(userId);
  }

  getUserByFitbitId(fitbitUserId: string): UserData | undefined {
    for (const user of this.users.values()) {
      if (user.fitbitTokens?.fitbitUserId === fitbitUserId) {
        return user;
      }
    }
    return undefined;
  }

  addActivity(userId: string, activity: any): void {
    const user = this.users.get(userId);
    if (user) {
      user.activities.push(activity);
      user.lastSync = new Date();
      console.log(`🏃 Cache: Atividade adicionada para usuário ${userId}:`, {
        name: activity.activityName,
        type: activity.activityType,
        calories: activity.calories,
        duration: activity.duration,
      });
    }
  }

  getAllUsers(): UserData[] {
    return Array.from(this.users.values());
  }

  clearUser(userId: string): void {
    this.users.delete(userId);
    console.log(`🗑️ Cache: Usuário ${userId} removido`);
  }
}
