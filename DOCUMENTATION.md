# Dia a Dia dos Pequenos - Controle de Tarefas e Recompensas

Este documento detalha o funcionamento e as regras de negócio da aplicação de controle de tarefas para crianças, conforme os requisitos solicitados.

## 1. Autenticação e Acesso
- **Obrigatoriedade de Conta:** O acesso à plataforma é restrito a usuários cadastrados.
- O usuário precisará criar uma conta (e-mail, senha, ou provedores sociais como Google) para entrar na aplicação.

## 2. Onboarding (Primeiro Login) e Gestão da Família
Ao realizar o primeiro login, o usuário terá opções para configurar seu ambiente familiar.

- **Criar uma Família:** O usuário poderá definir um nome para a família e cadastrar seus filhos.
  - **Dados dos Filhos:** Nome, Idade e Foto de perfil.
  - **Avatar Automático:** Caso não seja enviada uma foto, o sistema gerará um avatar automático contendo as iniciais do nome e sobrenome do filho.
- **Código da Família:** Após a criação da família, será gerado um código curto único (utilizando a biblioteca `nanoid`).
- **Entrar em uma Família Existente:**
  - Se a esposa (ou outro responsável) acessar a aplicação, ela não precisa criar uma nova família. Poderá inserir o **Código da Família** gerado anteriormente.
  - **Sistema de Notificações/Aprovação:** Ao utilizar o código, uma notificação será enviada ao administrador/criador da família. O solicitante só terá acesso aos dados após a provação desta notificação.

## 3. Telas Principais e Fluxo de Tarefas (Afazeres)

### Calendário Principal (Home)
- A tela principal terá como foco um **Calendário Grande**, permitindo visualização rápida e intuitiva dos dias.
- O calendário demonstrará visualmente se existem afazeres (tarefas) marcados para datas específicas, para cada criança.

### Cadastro de Afazeres
- Área dedicada para os pais criarem e atribuírem tarefas.
- As tarefas poderão ser alocadas a filhos específicos e para dias específicos da semana/mês.

### Sistema de Pontos e Recompensas
- **Ganho de Pontos:** Os filhos ganham pontos ao completar as tarefas. O processamento e contabilização dos pontos ocorrerá na virada de um dia para o outro (ou ao marcar o dia como concluído).
- **Cadastro de Recompensas:** Tela específica onde os pais cadastram prêmios/recompensas (ex: "Ir ao parque", "1 hora de videogame", "Sorvete") com um respectivo "custo" em pontos. 
- Os filhos poderão utilizar seus pontos acumulados para resgatar estas recompensas cadastradas.

## 4. Dashboard e Gestão Comportamental

### Dashboard de Desempenho
- Área de métricas contendo indicadores das crianças.
- **Rankings/Comparativos:** Visualização de qual filho concluiu mais atividades e qual filho obteve/resgatou mais recompensas.

### Sistema de Advertências (Perda de Pontos)
- **Ação Rápida:** Um botão/opção de rápido acesso para aplicar uma advertência comportamental em tempo real (ex: "Mordeu um colega na escola", "Faltou com respeito", etc.).
- **Níveis de Gravidade:** No momento de aplicar a advertência, o responsável escolherá a severidade/gravidade do ato (ex: Leve, Média, Grave).
- **Impacto na Pontuação:** Cada nível de gravidade debitará automaticamente uma quantidade pré-definida de pontos do saldo da criança, integrando o bom comportamento às recompensas.

---

**Próximos Passos (Para Definição Técnica):**
- Escolher o Banco de Dados (PostgreSQL, Supabase/Firebase, Prisma, etc.).
- Definir a biblioteca de Componentes/Design (Shadcn UI, Tailwind, etc.).
- Estruturar a modelagem de dados (Tabelas de Família, Usuários, Filhos, Tarefas, Histórico e Recompensas).
