# Cronograma de Desenvolvimento - Criançar

Este documento lista as tarefas em ordem lógica de implementação para a construção da aplicação, baseadas no `DOCUMENTATION.md` e `implementation_plan.md`.

## Fase 1: Setup da Infraestrutura e Base UI
- [x] Inicializar Prisma no projeto (`npx prisma init`).
- [x] Configurar conexão do PostgreSQL com o projeto (Supabase URL no `.env`).
- [x] Transportar o Schema Prisma definido no Plano de Implementação para o `schema.prisma`.
- [x] Rodar a primeira migração no banco (`npx prisma db push` ou `migrate dev`).
- [x] Instalar as bibliotecas da interface (`tailwind-variants`, `lucide-react`, `clsx`, `tailwind-merge`, `nanoid`).
- [x] Criar arquivo de utilitário base para classes UI (ex: `src/lib/utils.ts` com `twMerge`).
- [x] Criar componentes UI primários (Botões, Inputs, Cards) de acordo com o padrão estabelecido no `AGENTS.md`.

## Fase 2: Autenticação e Onboarding (NextAuth / Auth.js)
- [ ] Configurar NextAuth v5 com Credentials e Prisma Adapter.
- [ ] Criar páginas de fluxo de autenticação real (`/login`, `/signup`) com criptografia de senha (bcrypt).
- [ ] Criar a página de **Onboarding** (`/onboarding`):
  - [ ] Opção A: Criar Família (gera o Family Code curto com `nanoid`).
  - [ ] Opção B: Entrar em Família Existente via Código (Cria um registro `FamilyRequest`).
- [ ] Garantir que o usuário só consiga acessar o restante do app após ter uma tabela `Family` vinculada a ele.

## Fase 3: Layout Principal e Notificações (Home)
- [ ] Desenvolver o layout protegido (`<ProtectedLayout>`) com navegação inferior mobile (Bottom Navigation).
- [ ] Desenvolver sistema de aprovação (Header de Notificações):
  - [ ] Tela/Modal para o dono da Família aceitar/recusar convites de novos adultos tentando entrar na família.
- [ ] Criar a tela Home (`/home`):
  - [ ] Implementar componente grão-Calendário.
  - [ ] Conectar o calendário aos dias para navegar entre datas pregressas e futuras.

## Fase 4: Gestão de Filhos (Membros)
- [ ] Criar a interface de Gerenciamento de Filhos (`/children`):
  - [ ] Formulário de Adicionar Filho (Nome, Idade, Avatar Automático por iniciais).
  - [ ] Listagem de Filhos pertencentes à Família.
- [ ] No DB: Operações Prisma pra consultar os filhos da família do usuário logado.

## Fase 5: CRUD de Afazeres (Tarefas) e Rotina
- [ ] Tela de Criação de Afazeres (`/tasks/new`):
  - [ ] Selecionar o Filho.
  - [ ] Nome da Tarefa.
  - [ ] Valor da Tarefa (quantos pontos vale).
  - [ ] Atribuição de dia (quais dias ela precisa ser feita).
- [ ] Listagem das Tarefas na Home (vinculada ao Calendário):
  - [ ] Exibir checklist pro dia selecionado dependendo da criança filtrada.
- [ ] Lógica de Check-in:
  - [ ] Marcar tarefa como concluída -> Chama Server Action.
  - [ ] Adiciona os "Pontos" à pontuação atual da criança no Prisma de forma automática e instantânea.
  - [ ] Gravar a ação no `PointLog` (Histórico).

## Fase 6: Recompensas e Sistema Financeiro de Pontos
- [ ] Criar tela de Recompensas (`/rewards`):
  - [ ] Formulário para pais cadastrarem recompensas e seus "preços".
- [ ] Lógica de Resgate de Recompensa:
  - [ ] Listar recompensas na tela.
  - [ ] Pai clica em "Resgatar" e seleciona um dos filhos para descontar pontos em troca da "Entrega" da recompensa.
  - [ ] Gravar perda de pontos no `PointLog`.

## Fase 7: Dashboard e Punidade (Advertências)
- [ ] Desenvolver a interface do Dashboard (`/dashboard`):
  - [ ] Gráfico ou Ranking de filhos com mais pontos na família.
- [ ] Botão Flutuante (FAB) de Advertência Rápida:
  - [ ] Modal aparece sobre o app: Selecionar Criança, Motivo e Nível de Gravidade (-5, -20, -100 pontos).
  - [ ] Subtrair pontos na mesma hora e gravar o `PointLog`.

## Fase 8: PWA e Refinamentos (Mobile-first)
- [ ] Adicionar arquivo `manifest.json`.
- [ ] Definir Theme Colors no HTML (`<meta name="theme-color">`) e suporte a iOS Home Screen.
- [ ] Ajustar espaçamentos, tap-targets grandes (mínimo 44px de altura) para melhorar a usabilidade em celulares.
- [ ] Revisão geral do fluxo e deploy no Supabase/Vercel.
