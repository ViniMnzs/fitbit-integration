const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testSimpleIntegration() {
  console.log('🧪 Testando integração Fitbit simplificada...\n');

  try {
    // 1. Registrar usuário
    console.log('1. Registrando usuário...');
    const registerResponse = await axios.post(`${BASE_URL}/auth/register`, {
      email: 'test@example.com',
      name: 'Usuário Teste'
    });
    const userId = registerResponse.data.userId;
    console.log('✅ Usuário registrado:', registerResponse.data);

    // 2. Obter URL de autorização Fitbit
    console.log('\n2. Obtendo URL de autorização Fitbit...');
    const authUrlResponse = await axios.get(`${BASE_URL}/auth/fitbit/authorize?userId=${userId}`);
    console.log('✅ URL de autorização:', authUrlResponse.data.authUrl);
    console.log('📝 Copie esta URL e acesse no navegador para autorizar o Fitbit');

    // 3. Verificar dados do usuário
    console.log('\n3. Verificando dados do usuário...');
    const userDataResponse = await axios.get(`${BASE_URL}/dashboard/user?userId=${userId}`);
    console.log('✅ Dados do usuário:', userDataResponse.data);

    // 4. Listar todos os usuários
    console.log('\n4. Listando todos os usuários...');
    const allUsersResponse = await axios.get(`${BASE_URL}/dashboard/users`);
    console.log('✅ Todos os usuários:', allUsersResponse.data);

    // 5. Listar todas as atividades
    console.log('\n5. Listando todas as atividades...');
    const allActivitiesResponse = await axios.get(`${BASE_URL}/dashboard/activities`);
    console.log('✅ Todas as atividades:', allActivitiesResponse.data);

    console.log('\n🎉 Teste básico concluído!');
    console.log('\n📚 Próximos passos:');
    console.log('1. Configure as variáveis de ambiente no arquivo .env');
    console.log('2. Configure sua aplicação no Fitbit Developer Console');
    console.log('3. Acesse a URL de autorização para conectar o Fitbit');
    console.log('4. Configure webhooks no Fitbit Developer Console');
    console.log('5. Monitore os logs no console para ver as notificações');

  } catch (error) {
    console.error('❌ Erro durante os testes:', error.response?.data || error.message);
  }
}

// Executar apenas se chamado diretamente
if (require.main === module) {
  testSimpleIntegration();
}

module.exports = { testSimpleIntegration };
