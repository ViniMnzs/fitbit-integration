# Fitbit Integration API - Versão Simplificada

Sistema de integração com Fitbit para capturar dados de exercícios em tempo real.

## 🚀 Funcionalidades

- **Autenticação OAuth 2.0** com Fitbit
- **Coleta de dados** de exercícios via API
- **Webhooks** para notificações em tempo real
- **Cache em memória** para armazenar dados
- **Logs detalhados** no console
- **API REST** com documentação Swagger

## 📋 Pré-requisitos

- Node.js 18+
- Conta de desenvolvedor Fitbit

## 🛠️ Configuração

### 1. Instalar dependências

```bash
yarn install
```

### 2. Configurar variáveis de ambiente

```bash
cp env.example .env
```

Configure as variáveis no arquivo `.env`:

```env
# Fitbit OAuth Configuration
FITBIT_CLIENT_ID=your_fitbit_client_id
FITBIT_CLIENT_SECRET=your_fitbit_client_secret
FITBIT_REDIRECT_URI=http://localhost:3000/auth/fitbit/callback

# Application
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# Fitbit API
FITBIT_API_BASE_URL=https://api.fitbit.com
FITBIT_WEBHOOK_VERIFICATION_CODE=your_webhook_verification_code
```

### 3. Configurar Fitbit App

1. Acesse [Fitbit Developer Console](https://dev.fitbit.com/apps)
2. Crie uma nova aplicação
3. Configure as URLs de callback
4. Copie o Client ID e Client Secret

## 🚀 Executando a aplicação

```bash
# Desenvolvimento
yarn start:dev

# Produção
yarn build
yarn start:prod
```

A aplicação estará disponível em:
- **API**: http://localhost:3000
- **Documentação Swagger**: http://localhost:3000/api/docs

## 📚 Endpoints Principais

### Autenticação
- `POST /auth/register` - Registrar usuário
- `POST /auth/login` - Login
- `GET /auth/fitbit/authorize?userId=ID` - Obter URL de autorização Fitbit
- `GET /auth/fitbit/callback` - Callback OAuth Fitbit

### Fitbit Integration
- `GET /fitbit/activities?userId=ID&date=YYYY-MM-DD` - Obter atividades
- `GET /fitbit/activity-logs?userId=ID` - Obter logs de atividade
- `GET /fitbit/heart-rate?userId=ID&date=YYYY-MM-DD` - Obter dados de frequência cardíaca
- `POST /fitbit/subscriptions/:id?userId=ID` - Criar webhook subscription
- `DELETE /fitbit/subscriptions/:id?userId=ID` - Deletar webhook subscription

### Dashboard
- `GET /dashboard/user?userId=ID` - Dados do usuário
- `GET /dashboard/users` - Todos os usuários
- `GET /dashboard/activities` - Todas as atividades

### Webhooks
- `GET /webhooks/fitbit?verify=CODE` - Verificar webhook Fitbit
- `POST /webhooks/fitbit` - Receber notificações Fitbit

## 🔄 Fluxo de Funcionamento

### 1. **Registro do Usuário**
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "name": "João Silva"}'
```

### 2. **Autorização Fitbit**
```bash
# Obter URL de autorização
curl "http://localhost:3000/auth/fitbit/authorize?userId=USER_ID"

# Acessar a URL no navegador para autorizar
```

### 3. **Coleta de Dados**
```bash
# Buscar atividades
curl "http://localhost:3000/fitbit/activities?userId=USER_ID&date=2024-01-15"

# Buscar logs de atividade
curl "http://localhost:3000/fitbit/activity-logs?userId=USER_ID"
```

### 4. **Configurar Webhooks**
```bash
# Criar subscription
curl -X POST "http://localhost:3000/fitbit/subscriptions/SUBSCRIPTION_ID?userId=USER_ID"
```

## 🔔 Webhooks (Notificações em Tempo Real)

### **Como Funciona:**
1. **Webhook é apenas um gatilho** - notifica quando há novos dados
2. **Sistema faz chamada à API** do Fitbit para sincronizar dados reais
3. **Dados são armazenados** no cache em memória
4. **Logs detalhados** são impressos no console

### **Configuração no Fitbit:**
1. **URL de verificação**: `GET /webhooks/fitbit?verify=YOUR_VERIFICATION_CODE`
2. **URL de notificação**: `POST /webhooks/fitbit`

## 📊 Cache em Memória

- **Dados do usuário**: Informações básicas e tokens Fitbit
- **Atividades**: Exercícios capturados do Fitbit
- **Logs**: Histórico de sincronização
- **Tempo de vida**: Dados persistem enquanto a aplicação estiver rodando

## 🧪 Testando

```bash
# Teste básico
node scripts/test-simple.js

# Teste manual
curl http://localhost:3000/dashboard/users
```

## 📝 Logs no Console

O sistema imprime logs detalhados para debug:

```
👤 Novo usuário registrado: João Silva (joao@example.com)
🔗 URL de autorização gerada para usuário user_123: https://www.fitbit.com/oauth2/authorize?...
✅ Token obtido com sucesso para usuário user_123
🔔 Webhook recebido: {"subscriptionId": "12345", "eventType": "activities", ...}
🔄 Sincronizando atividades para João Silva...
📊 Buscando atividades do Fitbit para usuário 12345 na data 2024-01-15...
✅ Atividades obtidas com sucesso
🏃 Cache: Atividade adicionada para usuário user_123: {"name": "Running", "calories": 300, ...}
```

## 🎯 Vantagens da Versão Simplificada

- ✅ **Sem banco de dados** - mais simples de configurar
- ✅ **Cache em memória** - rápido para desenvolvimento
- ✅ **Logs detalhados** - fácil de debugar
- ✅ **Foco na integração** - sem complexidade desnecessária
- ✅ **Webhooks funcionais** - notificações em tempo real

## 📝 Licença

Este projeto está sob a licença MIT.