#!/bin/bash

echo "🚀 Configurando projeto Fitbit Integration..."

# Verificar se o Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não encontrado. Por favor, instale o Node.js 18+ primeiro."
    exit 1
fi

# Verificar se o Docker está instalado
if ! command -v docker &> /dev/null; then
    echo "❌ Docker não encontrado. Por favor, instale o Docker primeiro."
    exit 1
fi

# Instalar dependências
echo "📦 Instalando dependências..."
yarn install

# Configurar arquivo de ambiente
if [ ! -f .env ]; then
    echo "⚙️ Criando arquivo de configuração..."
    cp env.example .env
    echo "✅ Arquivo .env criado. Configure as variáveis de ambiente."
else
    echo "✅ Arquivo .env já existe."
fi

# Iniciar banco de dados
echo "🐘 Iniciando PostgreSQL..."
docker-compose up -d postgres

# Aguardar o banco estar pronto
echo "⏳ Aguardando PostgreSQL estar pronto..."
sleep 10

# Executar migrações (será feito automaticamente pelo TypeORM)
echo "🗄️ Configurando banco de dados..."

echo ""
echo "✅ Setup concluído!"
echo ""
echo "📋 Próximos passos:"
echo "1. Configure as variáveis no arquivo .env"
echo "2. Configure sua aplicação no Fitbit Developer Console"
echo "3. Execute: yarn start:dev"
echo "4. Acesse: http://localhost:3000/api/docs"
echo ""
echo "🔗 Links úteis:"
echo "- Fitbit Developer Console: https://dev.fitbit.com/apps"
echo "- Documentação da API: http://localhost:3000/api/docs"
echo ""
