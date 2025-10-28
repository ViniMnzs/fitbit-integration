const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testIntegration() {
  console.log('🧪 Testando integração Fitbit...\n');

  try {
    // 1. Registrar usuário
    console.log('1. Registrando usuário...');
    const registerResponse = await axios.post(`${BASE_URL}/auth/register`, {
      email: 'test@example.com',
      name: 'Usuário Teste'
    });
    console.log('✅ Usuário registrado:', registerResponse.data.user.email);

    // 2. Login
    console.log('\n2. Fazendo login...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'test@example.com'
    });
    const token = loginResponse.data.accessToken;
    console.log('✅ Login realizado com sucesso');

    // 3. Obter URL de autorização Fitbit
    console.log('\n3. Obtendo URL de autorização Fitbit...');
    const authUrlResponse = await axios.get(`${BASE_URL}/auth/fitbit/authorize?userId=${loginResponse.data.user.id}`);
    console.log('✅ URL de autorização:', authUrlResponse.data.authUrl);

    // 4. Testar endpoint de estatísticas (sem dados ainda)
    console.log('\n4. Testando endpoint de estatísticas...');
    const statsResponse = await axios.get(`${BASE_URL}/rewards/stats`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Estatísticas obtidas:', statsResponse.data);

    // 5. Testar leaderboard
    console.log('\n5. Testando leaderboard...');
    const leaderboardResponse = await axios.get(`${BASE_URL}/rewards/leaderboard`);
    console.log('✅ Leaderboard obtido:', leaderboardResponse.data);

    console.log('\n🎉 Todos os testes passaram! A integração está funcionando.');
    console.log('\n📚 Acesse a documentação Swagger em: http://localhost:3000/api/docs');

  } catch (error) {
    console.error('❌ Erro durante os testes:', error.response?.data || error.message);
  }
}

// Executar apenas se chamado diretamente
if (require.main === module) {
  testIntegration();
}

module.exports = { testIntegration };
