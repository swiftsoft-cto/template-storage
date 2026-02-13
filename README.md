# Storage

Microserviço de armazenamento de arquivos com NestJS + Prisma + PostgreSQL. Suporta armazenamento local ou S3.

## Pré-requisitos

- **Node.js** (v22 ou superior)
- **npm** ou **yarn**
- **PostgreSQL** (rodando localmente ou em container)

## Passo a passo para rodar o projeto

### 1. Clonar o repositório (se ainda não fez)

```bash
git clone <url-do-repositorio>
cd template-storage
```

### 2. Criar o arquivo de ambiente

Copie o arquivo de exemplo e ajuste as variáveis conforme necessário:

```bash
cp env.example .env
```

> **Windows (PowerShell):**
> ```powershell
> Copy-Item env.example .env
> ```

### 3. Configurar as variáveis de ambiente

Edite o arquivo `.env` e ajuste pelo menos:

- **DATABASE_URL**: URL de conexão com o PostgreSQL  
  Exemplo: `postgresql://postgres:root@localhost:5432/storage?schema=public`

- **API_KEYS**: Chaves de API separadas por vírgula (obrigatório para autenticação)

- **STORAGE_DRIVER**: `local` ou `s3` (para armazenamento local ou S3)

- **STORAGE_LOCAL_ROOT**: Caminho para salvar arquivos (quando `STORAGE_DRIVER=local`)

### 4. Instalar dependências

```bash
npm install
```

### 5. Gerar o Prisma Client

```bash
npx prisma generate
```

### 6. Executar as migrations do banco de dados

Certifique-se de que o PostgreSQL está rodando e que o banco `storage` existe (ou será criado automaticamente). Em seguida:

```bash
npx prisma migrate dev
```

Para criar o banco manualmente no PostgreSQL:
```sql
CREATE DATABASE storage;
```

### 7. Iniciar a aplicação

**Modo desenvolvimento** (com hot-reload):
```bash
npm run start:dev
```

**Modo produção** (primeiro faça o build):
```bash
npm run build
npm run start:prod
```

### 8. Verificar se está funcionando

A aplicação sobe por padrão na porta **3020**. Acesse:

- **Health check**: `http://localhost:3020/health`  
  (Se `HEALTH_PUBLIC=true`, não exige API key; caso contrário, envie o header `X-Api-Key`)

## Variáveis de ambiente principais

| Variável | Obrigatório | Descrição |
|----------|-------------|-----------|
| PORT | Sim | Porta da aplicação (ex: 3020) |
| API_KEYS | Sim | Chaves de API separadas por vírgula |
| DATABASE_URL | Sim | URL PostgreSQL |
| STORAGE_DRIVER | Sim | `local` ou `s3` |
| STORAGE_LOCAL_ROOT | Se local | Diretório para arquivos locais |
| S3_* | Se S3 | Região, bucket, credenciais AWS |

Consulte `env.example` para a lista completa e descrições detalhadas.

## Comandos úteis

| Comando | Descrição |
|---------|-----------|
| `npm run start:dev` | Inicia em modo desenvolvimento |
| `npm run build` | Gera o build de produção |
| `npm run start:prod` | Inicia em modo produção |
| `npx prisma migrate dev` | Aplica migrations em desenvolvimento |
| `npx prisma studio` | Abre o Prisma Studio (interface visual do banco) |

## Licença

ISC
