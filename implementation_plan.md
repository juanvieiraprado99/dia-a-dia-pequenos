# Plano de Implementação: Dia a Dia dos Pequenos

Este documento detalha as decisões técnicas, a stack e o cronograma de implementação da aplicação "Dia a Dia dos Pequenos".

## User Review Required
> [!IMPORTANT]
> Apenas após a sua aprovação deste plano é que iremos iniciar a configuração do banco de dados e programação! Por favor, revise o modelo de banco de dados (`Prisma Schema`) e os layouts propostos.

## 1. Stack Tecnológica
- **Framework**: Next.js 16 (App Router)
- **Styling e UI**: Tailwind CSS v4, `tailwind-variants`, Shadcn UI, ícones Lucide, padrão de componentes documentado em [src/components/ui/AGENTS.md](file:///c:/repos/criancar/src/components/ui/AGENTS.md). Foco **Mobile-first** e PWA (Progressive Web App).
- **Database e Autenticação**: Supabase (PostgreSQL + Supabase Auth).
- **ORM**: Prisma (interagindo nativamente com as tabelas do Supabase).

## 2. Modelagem do Banco de Dados (Prisma Schema)

O plano inclui a criação das seguintes tabelas principais:

```prisma
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String?
  familyId  String?
  family    Family?  @relation(fields: [familyId], references: [id])
  role      String   @default("parent") // "admin" (dono da família) ou "parent"
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  familyRequests FamilyRequest[] // Solicitações feitas caso tente entrar pelo código
}

model Family {
  id        String   @id @default(uuid())
  code      String   @unique // Nanoid gerado curto, ex: "aB3k9v"
  name      String
  members   User[]
  children  Child[]
  rewards   Reward[]
  createdAt DateTime @default(now())
}

model FamilyRequest {
  id        String   @id @default(uuid())
  familyId  String
  userId    String
  status    String   @default("pending") // "pending", "approved", "rejected"
  user      User     @relation(fields: [userId], references: [id])
  createdAt DateTime @default(now())
}

model Child {
  id        String   @id @default(uuid())
  familyId  String
  family    Family   @relation(fields: [familyId], references: [id])
  name      String
  age       Int
  avatarUrl String?
  points    Int      @default(0)
  tasks     Task[]
  createdAt DateTime @default(now())
}

model Task {
  id          String   @id @default(uuid())
  childId     String
  child       Child    @relation(fields: [childId], references: [id])
  title       String
  pointsValue Int
  dayOfWeek   Int      // 0 = Dom, 1 = Seg... ou campo Date para tasks não recorrentes
  isCompleted Boolean  @default(false)
  completedAt DateTime?
  createdAt   DateTime @default(now())
}

model Reward {
  id          String   @id @default(uuid())
  familyId    String
  family      Family   @relation(fields: [familyId], references: [id])
  title       String
  cost        Int
  createdAt   DateTime @default(now())
}

// Opcional para Analytics de Histórico de Advertências e Ganho/Gasto de Pontos
model PointLog {
  id          String   @id @default(uuid())
  childId     String
  amount      Int      // Positivo (ganho tarefa) ou Negativo (resgate recompensa / advertência)
  reason      String   // Ex: "Tarefa XPTO concluída", "Advertência: Mordeu o amiguinho", "Resgate de sorvete"
  createdAt   DateTime @default(now())
}
```

## 3. Estrutura de Rotas e Telas (UX/UI)

A proposta de rotas (Mobile-first, layout amigável para dedos, menu inferior tipo "Bottom Navigation"):

- `/login` e `/signup`: fluxos de autenticação nativa com Supabase Auth.
- `/onboarding`: logo após o primeiro login, exibe opções para "Nova Família" ou "Entrar com Código Único".
- Pós-Onboarding (Para adultos logados):
  - **`/home` (Main)**:
    - Widget superior com notificações in-app (Sino) se existirem pedidos para entrar na família (Family Requests).
    - Componente Calendário gigante, exibindo marcadores/bolinhas de afazeres diários, filtráveis por filho.
  - **`/children`**: Cadastro de crianças e listagem. Ao clicar na criança, vê o detalhe de pontos e tarefas daquela criança.
  - **`/tasks`**: Tela para cadastrar novas tarefas ("Varrer a sala", etc), atribuir a uma criança, valor em pontos e dia de execução.
  - **`/rewards`**: Lista de recompensas da família, e botões `[Resgatar x Pontos]` caso uma criança tenha atingido a meta e o pai vá "entregar" o prêmio fisicamente.
  - **`/dashboard`**: Gráficos visuais (Rankings, comparativos), com um `Floating Action Button (FAB)` vermelho e chamativo para a **"Ação Rápida de Advertência"** (onde é possível descrever o ato, escolher Severidade, ex: -10, -50 ou -100 pontos).

## 4. Proposed Changes

### Configuration
#### [NEW] [schema.prisma](file:///c:/repos/criancar/prisma/schema.prisma)
(Modelagem do banco de dados).

### Supabase e Auth
#### [NEW] [supabase.ts](file:///c:/repos/criancar/src/lib/supabase.ts)
(Instâncias e wrappers da conexão Supabase Client).

### Core UI Framework
- Instalação e uso em conformidade a [AGENTS.md](file:///c:/repos/criancar/AGENTS.md) (Shadcn, Tailwind CSS Variants `tv`).

## 5. Próximos Passos Pós-Aprovação Pelo Usuário
1. [EXECUTION] Iniciar/criar repositório do Prisma CLI local e dar setup no projeto via SQLite local inicial ou direto Postgres URL do Supabase, se fornecido.
2. Criar a estrutura core e tela de Login/Onboarding.
