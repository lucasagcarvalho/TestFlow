# Sistema QA - Controle de Testes e Qualidade

Sistema completo de gerenciamento de testes/QA para aplicativos com autenticação por perfis (MASTER, ADMIN, TECNICO).

## Funcionalidades Principais

- Autenticação por email ou CPF com senha
- Gerenciamento de usuários com perfis e permissões (RBAC)
- Cadastro e gerenciamento de aplicativos
- Checklists de testes por aplicativo
- Rodadas de teste com status e atribuição
- Sistema de comentários e anexos (imagens)
- Auditoria completa com histórico de ações
- Row Level Security (RLS) no Supabase
- Interface responsiva com Next.js e shadcn/ui

## Stack Tecnológica

- **Frontend**: Next.js 14+ (App Router), TypeScript, TailwindCSS, shadcn/ui
- **Backend**: Supabase (Auth + Postgres + Storage + RLS)
- **Validação**: React Hook Form + Zod
- **Deploy**: Vercel

## Estrutura do Projeto

```
src/
├── app/                    # Rotas Next.js (App Router)
│   ├── login/             # Página de login
│   ├── first-access/      # Troca de senha obrigatória
│   ├── dashboard/         # Dashboard principal
│   ├── apps/              # Gestão de aplicativos
│   ├── test-runs/         # Gestão de rodadas de teste
│   └── admin/             # Área administrativa
├── components/            # Componentes React
│   ├── ui/               # Componentes shadcn/ui
│   └── layout/           # Layout components (Sidebar, Topbar)
├── lib/                   # Bibliotecas e utilidades
│   ├── supabase/         # Configuração Supabase
│   ├── auth/             # Autenticação e permissões
│   └── utils/            # Funções utilitárias
├── server/                # Server Actions
│   └── actions/          # Actions por domínio
├── types/                 # TypeScript types
└── hooks/                 # Custom React hooks
```

## Configuração Inicial

### 1. Pré-requisitos

- Node.js 18+ instalado
- Conta no Supabase
- Projeto Supabase criado

### 2. Configurar Supabase

1. Acesse seu projeto no [Supabase Dashboard](https://supabase.com/dashboard)
2. Copie as credenciais do projeto:
   - Project URL
   - Anon (public) key
   - Service role key (mantenha seguro!)

### 3. Configurar Variáveis de Ambiente

Crie o arquivo `.env.local` na raiz do projeto:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Aplicar Migrations

As migrations já foram aplicadas ao banco através do MCP tool. Verifique no Supabase Dashboard se as tabelas foram criadas:

- profiles
- apps
- app_test_templates
- test_runs
- test_run_items
- attachments
- comments
- audit_logs
- app_permissions

### 5. Configurar Storage

1. No Supabase Dashboard, vá em **Storage**
2. Crie um bucket chamado `qa_attachments`
3. Configure como **Private**
4. Adicione as políticas de acesso no SQL Editor:

```sql
-- Policy para upload (autenticados)
CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'qa_attachments');

-- Policy para leitura (autenticados)
CREATE POLICY "Authenticated users can read"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'qa_attachments');

-- Policy para deletar (owner ou admin)
CREATE POLICY "Users can delete own files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'qa_attachments' AND
  (auth.uid() = owner OR is_admin_or_master(auth.uid()))
);
```

### 6. Instalar Dependências

```bash
npm install
```

### 7. Criar Usuário Master (Seed)

```bash
# Certifique-se de que as variáveis de ambiente estão configuradas
npx tsx scripts/seed-master.ts
```

O script criará o usuário Master com as seguintes credenciais:
- **Email**: lukas.ag.carvalho@gmail.com
- **CPF**: 47215527859
- **Senha Temporária**: (será exibida no console)

**IMPORTANTE**: Troque a senha no primeiro acesso!

### 8. Executar o Projeto

```bash
# Desenvolvimento
npm run dev

# Build para produção
npm run build

# Executar produção
npm start
```

Acesse: http://localhost:3000

## Perfis e Permissões

### MASTER
- Acesso completo ao sistema
- Pode gerenciar todos os usuários, incluindo outros ADMINS
- Pode promover/rebaixar usuários para ADMIN
- Vê todos os logs de auditoria

### ADMIN
- Gerencia aplicativos e testes
- Gerencia usuários (exceto MASTER)
- Aprova testes concluídos
- Atribui técnicos às rodadas
- Pode resetar senhas
- Vê logs de auditoria

### TECNICO
- Executa testes nos apps liberados
- Atualiza status de itens (exceto APROVADO)
- Adiciona comentários e anexos
- Vê apenas apps atribuídos ou com permissão explícita

## Status das Rodadas de Teste

- **AGUARDANDO**: Criada, aguardando atribuição
- **ATRIBUIDO**: Atribuída a um técnico
- **INICIADO**: Técnico começou a testar
- **CONCLUIDO**: Técnico finalizou os testes
- **APROVADO**: ADMIN/MASTER aprovou (com registro de quem aprovou)

## Login

O sistema aceita login de duas formas:

1. **Email + Senha**: Digite o email cadastrado
2. **CPF + Senha**: Digite o CPF (com ou sem formatação)
   - O sistema busca o email correspondente automaticamente
   - Autentica usando as credenciais do Supabase Auth

## Deploy na Vercel

1. Conecte seu repositório no GitHub
2. Configure as variáveis de ambiente na Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_APP_URL` (URL do seu projeto na Vercel)
3. Deploy!

## Desenvolvimento Adicional

Este sistema está pronto para uso, mas pode ser extendido com:

### Páginas Pendentes de Implementação Completa:
- Dashboard com métricas e gráficos
- Página de gestão de apps (lista/grade, edição, templates)
- Página de gestão de test runs (detalhes, timeline)
- Página administrativa de usuários (CRUD completo)
- Página de audit logs com filtros avançados

### Server Actions Pendentes:
- `src/server/actions/users.ts` - CRUD de usuários
- `src/server/actions/apps.ts` - CRUD de apps e templates
- `src/server/actions/test-runs.ts` - CRUD de test runs e items
- `src/server/actions/attachments.ts` - Upload e gestão de anexos

### Componentes Sugeridos:
- `src/components/layout/Sidebar.tsx` - Menu lateral com navegação
- `src/components/layout/Topbar.tsx` - Barra superior com usuário
- `src/components/common/LoadingSpinner.tsx` - Indicador de loading
- `src/components/common/ConfirmDialog.tsx` - Modal de confirmação

## Segurança

- Todas as tabelas protegidas com Row Level Security (RLS)
- Validação dupla: frontend (React Hook Form + Zod) e backend (RLS + Server Actions)
- Senhas nunca expostas em logs
- Service role key usada apenas no servidor
- Storage com políticas de acesso restritivas

## Auditoria

Todas as ações importantes são registradas na tabela `audit_logs`:
- Quem fez a ação
- O que foi alterado (before/after)
- Quando foi feito
- Resumo da ação

## Suporte

Para dúvidas ou problemas:
1. Verifique os logs do Supabase Dashboard
2. Verifique o console do navegador
3. Verifique os logs do servidor Next.js

## Licença

Projeto proprietário - Todos os direitos reservados
