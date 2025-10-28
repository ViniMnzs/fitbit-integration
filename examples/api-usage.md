# Exemplos de Uso da API

## 1. Fluxo de Autenticação

### Registrar Usuário
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@exemplo.com",
    "name": "João Silva"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@exemplo.com"
  }'
```

### Obter URL de Autorização Fitbit
```bash
curl -X GET "http://localhost:3000/auth/fitbit/authorize?userId=USER_ID"
```

## 2. Integração com Fitbit

### Obter Atividades
```bash
curl -X GET "http://localhost:3000/fitbit/activities?date=2024-01-15" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Obter Logs de Atividade
```bash
curl -X GET "http://localhost:3000/fitbit/activity-logs?limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Obter Dados de Frequência Cardíaca
```bash
curl -X GET "http://localhost:3000/fitbit/heart-rate?date=2024-01-15" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Criar Webhook Subscription
```bash
curl -X POST "http://localhost:3000/fitbit/subscriptions/SUBSCRIPTION_ID" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 3. Sistema de Recompensas

### Obter Estatísticas do Usuário
```bash
curl -X GET "http://localhost:3000/rewards/stats" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Obter Leaderboard
```bash
curl -X GET "http://localhost:3000/rewards/leaderboard?limit=10"
```

## 4. Webhooks

### Verificar Webhook (Fitbit)
```bash
curl -X GET "http://localhost:3000/webhooks/fitbit?verify=YOUR_VERIFICATION_CODE"
```

### Receber Notificação (Fitbit)
```bash
curl -X POST "http://localhost:3000/webhooks/fitbit" \
  -H "Content-Type: application/json" \
  -d '{
    "subscriptionId": "12345",
    "ownerId": "fitbit_user_id",
    "ownerType": "user",
    "eventType": "activities",
    "dateTime": "2024-01-15T10:30:00.000Z",
    "collectionType": "activities",
    "resourcePath": "/1/user/-/activities/date/2024-01-15.json"
  }'
```

## 5. Exemplo de Resposta de Estatísticas

```json
{
  "totalPoints": 150,
  "totalCaloriesBurned": 2500,
  "totalSteps": 12000,
  "totalActiveMinutes": 180,
  "recentExercises": [
    {
      "id": "uuid",
      "activityName": "Running",
      "activityType": "running",
      "calories": 300,
      "duration": 30,
      "pointsEarned": 15,
      "startTime": "2024-01-15T07:00:00.000Z",
      "endTime": "2024-01-15T07:30:00.000Z"
    }
  ]
}
```

## 6. Configuração do Frontend

### JavaScript/TypeScript
```javascript
const API_BASE = 'http://localhost:3000';

// Registrar usuário
const registerUser = async (email, name) => {
  const response = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, name })
  });
  return response.json();
};

// Obter estatísticas
const getUserStats = async (token) => {
  const response = await fetch(`${API_BASE}/rewards/stats`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  return response.json();
};

// Obter URL de autorização Fitbit
const getFitbitAuthUrl = async (userId) => {
  const response = await fetch(`${API_BASE}/auth/fitbit/authorize?userId=${userId}`);
  const data = await response.json();
  return data.authUrl;
};
```

### React Hook Example
```javascript
import { useState, useEffect } from 'react';

const useFitbitIntegration = (token) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3000/rewards/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchStats();
    }
  }, [token]);

  return { stats, loading, refetch: fetchStats };
};
```

## 7. Configuração de Produção

### Variáveis de Ambiente
```env
# Produção
DATABASE_URL=postgresql://user:password@prod-db:5432/fitbit_integration
FITBIT_CLIENT_ID=your_production_client_id
FITBIT_CLIENT_SECRET=your_production_client_secret
FITBIT_REDIRECT_URI=https://yourdomain.com/auth/fitbit/callback
JWT_SECRET=your_production_jwt_secret
NODE_ENV=production
PORT=3000
```

### Dockerfile
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "start:prod"]
```

### Docker Compose para Produção
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://user:password@db:5432/fitbit_integration
      - NODE_ENV=production
    depends_on:
      - db
  
  db:
    image: postgres:15
    environment:
      POSTGRES_DB: fitbit_integration
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```
