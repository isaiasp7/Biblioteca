# Fase 1 — Especificação de Produto, UX e Prototipagem no Figma (`Lumen`)

**Projeto:** Lumen — Sistema de Empréstimos e Vitrine de Acervo  
**Fase:** Fase 1 (Idealização, Identidade Visual e Prototipagem)  
**Responsável:** Tech Lead & Product Designer  
**Executor:** Engenheiro de Software / Designer Responsável  
**Decisões consolidadas da Demanda #01:**
- `DEC-01`: Modelo exclusivo de empréstimos (sem venda/e-commerce).
- `DEC-02`: Naming oficial **Lumen**.
- `DEC-03`: Modelagem por `Exemplar` (`Copy`) individualizado.
- `DEC-04`: Padrão de código, rotas e contratos da API em **Inglês** (RESTful plural, ex.: `/books`, `/authors`, `/copies`, `/loans`).
- `DEC-05`: Stack de Front-end na Fase 3 será **Vue 3**.
- `DEC-06`: Direção estética inspirada em *Spider-Verse* (**Neo-Brutalismo + Comic Pop-Art / Halftone**).

---

## 1. Documento de Visão do Produto

A **Lumen** é uma plataforma web de gestão de acervo e empréstimos de livros que combina a clareza de uma vitrine editorial moderna com o controle operacional rigoroso de exemplares físicos. O sistema permite que leitores explorem títulos disponíveis, solicitem empréstimos e acompanhem prazos de devolução em sua estante pessoal, enquanto bibliotecários e gerentes administram autores, livros, exemplares, retiradas, devoluções e bloqueios por atraso com integridade de dados.

---

## 2. Definição do Problema e Proposta de Valor

### Problema
1. **Para o leitor:** Sistemas tradicionais de biblioteca têm interfaces datadas, difíceis de navegar, sem transparência imediata sobre quantos exemplares estão disponíveis agora e sem visibilidade clara de prazos e bloqueios.
2. **Para a operação:** Controles manuais ou CRUDs simples (sem separação entre obra e exemplar físico) geram inconsistência de estoque, empréstimos duplicados do mesmo livro e falta de rastreabilidade de quem está com qual cópia.

### Proposta de Valor
- **Vitrine engajadora:** Experiência de descoberta de livros com identidade visual autoral (*Neo-Brutalist Comic*), filtros claros e status em tempo real de disponibilidade.
- **Confiabilidade operacional:** Cada unidade física (`Copy`/`Exemplar`) possui ciclo de vida próprio, impedindo empréstimos fantasmas e aplicando bloqueio automático em caso de atraso.

---

## 3. Usuários, Personas e Necessidades

| Perfil | Persona | Necessidades Principais |
| :--- | :--- | :--- |
| **Leitor (`READER` / `USER`)** | *Marina, 23 anos, estudante e leitora frequente* | Buscar livros por título/autor/gênero; saber na hora se há exemplar disponível; solicitar empréstimo sem burocracia; ver seus empréstimos ativos e data limite de devolução; entender por que está bloqueada caso atrase. |
| **Operador / Bibliotecário (`LIBRARIAN` / `OPERATOR`)** | *Carlos, 31 anos, atendente da biblioteca* | Cadastrar livros e seus exemplares; registrar entrega/retirada e devolução de empréstimos; marcar exemplar como danificado ou perdido na devolução; consultar leitores com atraso. |
| **Gerente (`MANAGER`)** | *Helena, 40 anos, gestora do acervo* | Tudo o que o operador faz + cadastrar/editar/excluir autores e gerenciar permissões de usuários/operadores. |

---

## 4. Principais Jornadas dos Usuários

### Jornada A — Descoberta e Solicitação de Empréstimo (Leitor)
1. Acessa a **Vitrine Lumen** (catálogo público ou autenticado).
2. Filtra por gênero ou busca por título/autor.
3. Clica em um card e abre a **Página de Detalhes do Livro**.
4. Verifica a disponibilidade (ex.: *"2 de 4 exemplares disponíveis"*).
5. Clica em **"Solicitar Empréstimo"** (se não estiver logado, é direcionado ao **Login**; se estiver bloqueado por atraso ou no limite de 3 empréstimos, vê um alerta claro explicando o motivo).
6. Confirma a solicitação e acompanha o item em **"Minha Estante"**.

### Jornada B — Devolução e Inspeção do Exemplar (Operador)
1. Acessa o **Painel Operacional** -> aba **Empréstimos Ativos**.
2. Localiza o empréstimo pelo leitor ou código do exemplar.
3. Registra a **Devolução**, informando o estado do exemplar (`DISPONIVEL` ou `DANIFICADO`).
4. O sistema encerra o empréstimo, libera o exemplar (se íntegro) e, se houve atraso, registra o histórico (liberando ou mantendo regras de bloqueio conforme política definida).

### Jornada C — Gestão de Catálogo e Exemplares (Operador / Gerente)
1. Acessa o **Painel Administrativo** -> **Livros** (ou **Autores**, se Gerente).
2. Cadastra um novo livro vinculando a um autor existente e adiciona *N* exemplares físicos com códigos individuais.

---

## 5. Requisitos Funcionais e Não Funcionais (Refinados para o MVP)

### Funcionais (MVP V1)
- **RF01 (Autenticação e Perfis):** Cadastro de leitor, login com token (JWT na Fase 3) e controle de acesso por perfil (`READER`, `LIBRARIAN`, `MANAGER`).
- **RF02 (Gestão de Autores):** CRUD completo de autores (restrito a `MANAGER`), bloqueando duplicidade e exclusão de autor com livros vinculados.
- **RF03 (Gestão de Livros):** CRUD completo de livros (`LIBRARIAN` e `MANAGER`), com ISBN único, categoria (`GeneroLivro`), data de publicação e vínculo a autor existente.
- **RF04 (Gestão de Exemplares):** Cadastro e listagem de exemplares (`Copy`) vinculados a um livro, com status (`AVAILABLE`, `LOANED`, `AWAITING_PICKUP`*, `DAMAGED`, `LOST`).
- **RF05 (Empréstimo e Limite):** Leitor pode ter no máximo **3 empréstimos ativos simultâneos**; empréstimo vincula um exemplar específico disponível.
- **RF06 (Devolução e Bloqueio por Atraso):** Registro de devolução atualiza o status do exemplar; leitor com qualquer empréstimo em atraso fica **bloqueado** para novos empréstimos até devolver o(s) item(ns) pendente(s) *(sem cálculo financeiro de multa na V1)*.
- **RF07 (Vitrine e Busca):** Catálogo paginado com busca por título e filtro por categoria/disponibilidade.

### Não Funcionais (MVP V1)
- **RNF01:** API REST em **Inglês**, padronizada com DTOs e payload de erro único.
- **RNF02:** Proteção contra condição de corrida na seleção do exemplar disponível.
- **RNF03:** Design System consistente entre Vitrine e Painel Admin, responsivo (Desktop `1440px` e Mobile `375px`) e acessível (contraste WCAG AA nos textos de leitura).

---

## 6. Priorização (Matriz MoSCoW)

| Classificação | Funcionalidades | Versão Alvo |
| :--- | :--- | :---: |
| **Must Have** | Login/Cadastro e Perfis; CRUD de Autores; CRUD de Livros; Gestão de Exemplares (`Copy`); Vitrine/Catálogo + Detalhes do Livro; Empréstimo e Devolução; Limite de 3 livros; Bloqueio por atraso (sem multa); Minha Estante (empréstimos do usuário). | **V1 (MVP)** |
| **Should Have** | Notificações por e-mail (confirmação e lembrete de devolução); Pesquisa avançada combinada (título + autor + ano + disponibilidade); Renovação de empréstimo. | **V1.5** |
| **Could Have** | Fila de reserva para livros esgotados (janela de 24h); Sistema completo de multas (cálculo R\$ 2,00/dia + registro de pagamentos); Dashboard com métricas gerenciais. | **V2** |
| **Won't Have (agora)** | Gateway de pagamento online; OAuth2/Login social; App mobile nativo. | **Fora do escopo atual** |

---

## 7. Sitemap e Arquitetura da Informação

```text
LUMEN
├── [Público / Leitor]
│   ├── / (Home / Vitrine do Acervo)
│   ├── /books/:id (Detalhes do Livro + Disponibilidade + Ação de Empréstimo)
│   ├── /login e /register (Autenticação)
│   └── /my-shelf (Minha Estante: Empréstimos ativos, Histórico, Status de bloqueio)
│
└── [Área Administrativa — LIBRARIAN / MANAGER]
    ├── /admin/loans (Gestão de Empréstimos e Devoluções)
    ├── /admin/books (CRUD de Livros + Gestão de Exemplares por Livro)
    └── /admin/authors (CRUD de Autores — exclusivo MANAGER)
```

---

## 8. Fluxos de Navegação Principais

1. **Fluxo de Empréstimo (Happy Path & Erros):**
   `Vitrine` -> `Detalhe do Livro` -> `[Clica Solicitar Empréstimo]` ->
   - *Não logado?* -> `Login` -> retorna ao `Detalhe do Livro`.
   - *Bloqueado por atraso ou >= 3 livros?* -> Exibe **Banner/Modal de Impedimento** com link para `Minha Estante`.
   - *Sem exemplar disponível?* -> Botão desabilitado (`Esgotado no momento`).
   - *Elegível e disponível?* -> `Modal de Confirmação` (mostra prazo de devolução) -> `Sucesso` -> redireciona/atalho para `Minha Estante`.
2. **Fluxo de Devolução (Operador):**
   `Admin > Empréstimos` -> `Filtra por Ativos / Atrasados` -> `Clica Registrar Devolução` -> `Seleciona condição do exemplar (Íntegro / Danificado / Perdido)` -> `Confirma` -> `Lista atualizada`.

---

## 9. Direcionamento de Identidade Visual e Design da Vitrine (`Lumen`)

### Nome do Estilo e Referências
O estilo visual que você descreveu — inspirado em *Homem-Aranha no Aranhaverso* — combina técnicas de **2.5D Stylized / Comic-Book Pop-Art** aplicadas ao UI Design como **Neo-Brutalismo (Neobrutalism) + Estética Comic/Zine**.

**Elementos característicos que você pode explorar no Figma:**
- **Contornos marcados:** Bordas sólidas escuras (`2px` a `3px`) em cards, botões, inputs e badges.
- **Sombras duras (Hard Shadows):** Deslocamento sólido sem desfoque (ex.: `4px 4px 0px #121212`), dando sensação de recorte/quadrinho.
- **Texturas pontuais:** *Halftone* (retícula de pontos) e pequenos detalhes de *aberração cromática* ou hachuras **apenas em áreas decorativas** (hero, fundo de badges, ilustrações), nunca atrás de textos longos.
- **Contraste e Paleta:** Fundo claro estilo papel/off-white (ex.: `#FAF7F0` ou `#F4F1EA`) com 1 cor primária vibrante + 1 cor de destaque elétrica (ex.: amarelo/ciano/magenta/laranja) + preto tinta (`#111111`).

> **Regra de Tech Lead sobre Acessibilidade:** A estética *Spider-Verse* é incrível para destaque de portfólio, mas em uma biblioteca o usuário precisa ler títulos, autores e datas sem cansaço visual. **Proibido** usar fontes estilizadas de HQ em parágrafos, tabelas ou formulários; reserve fontes expressivas para **títulos principais (`H1/H2`), logo e badges**.

### Decisões Criativas em Aberto (Para você definir no Figma)
1. **Logotipo da Lumen:** Criar um símbolo + wordmark (ex.: feixe de luz + livro aberto em traço comic/geométrico).
2. **Paleta de Cores:** Definir as cores exatas (Primária, Secundária/Acento, Fundo Papel, Texto Tinta, Estados semânticos: Disponível, Esgotado, Atrasado/Bloqueado).
3. **Par Tipográfico:** Escolher 1 fonte Display expressiva (títulos) + 1 fonte Sans-serif altamente legível (corpo e UI).

---

## 10. Orientações para Wireframes e Especificações das Telas (Figma)

Antes de colorir (alta fidelidade), crie **wireframes em baixa/média fidelidade** para validar hierarquia e espaço. Depois, construa um pequeno **Design System** no Figma (`Cores`, `Tipografia`, `Botões`, `Inputs`, `Card de Livro`, `Badges de Status`, `Modais`) e prototipe as **7 telas obrigatórias** abaixo (Desktop `1440px` + versão responsiva Mobile `375px` das telas públicas):

1. **`01 - Design System & Brand Board`:** Logo Lumen, paleta, tipografia, grid, componentes base e seus estados (`default`, `hover`, `disabled`, `error`).
2. **`02 - Vitrine / Home (`/`)`:** Header (Logo Lumen, busca com atalho `Ctrl+K`, botão Login/Minha Estante), Hero editorial com chamada da marca, barra de filtros (Categoria, Disponibilidade), grid de cards de livros (capa/placeholder estilizado, título, autor, badge de disponibilidade) e paginação.
3. **`03 - Detalhes do Livro (`/books/:id`)`:** Capa em destaque, metadados completos (ISBN, autor, gênero, ano), contador real de exemplares disponíveis (ex.: `2 disponíveis de 5`), botão principal **"Solicitar Empréstimo"** (mostrar também estado desabilitado/esgotado e estado de usuário bloqueado).
4. **`04 - Login e Cadastro (`/login`, `/register`)`:** Formulário limpo, feedback de validação inline e alternância entre Entrar / Criar conta.
5. **`05 - Minha Estante (`/my-shelf`)`:** Resumo do leitor (ex.: *"2/3 empréstimos ativos"* + banner de alerta caso esteja bloqueado por atraso), lista de empréstimos ativos com data limite de devolução e aba/seção de histórico.
6. **`06 - Painel Admin: Empréstimos e Devoluções (`/admin/loans`)`:** Tabela/cards operacionais com filtro (`Ativos`, `Atrasados`, `Devolvidos`) e modal de **"Registrar Devolução"** (seleção do estado do exemplar: Íntegro, Danificado, Perdido).
7. **`07 - Painel Admin: Livros, Exemplares e Autores (`/admin/books` e `/admin/authors`)`:** Listagem com busca, modal/tela de cadastro/edição de livro + painel para adicionar/visualizar os exemplares (`Copy`) de cada livro e CRUD de autores (visível para `MANAGER`).

---

## 11. Critérios para Validar o Protótipo no Figma

Quando você me apresentar o protótipo (via imagens/prints exportados ou descrição estruturada das telas e fluxos), vou avaliá-lo com os seguintes critérios antes de liberar a **Fase 2**:

- [ ] **Coerência de Marca:** A estética *Neo-Brutalist Comic (Spider-Verse)* está reconhecível, sem prejudicar a legibilidade ou o contraste (WCAG AA).
- [ ] **Completude do MVP:** Todas as 7 telas obrigatórias existem e cobrem os fluxos de Leitor, Operador e Gerente.
- [ ] **Estados Reais:** O protótipo mostra não só o "caminho feliz", mas também estado vazio (*empty state*), erro de formulário, livro esgotado e leitor bloqueado por atraso.
- [ ] **Responsividade:** Pelo menos a Vitrine, Detalhes do Livro e Minha Estante possuem versão Mobile (`375px`) coerente.
- [ ] **Prototipagem Navegável:** Os fluxos principais (Vitrine -> Detalhe -> Login -> Solicitar Empréstimo -> Minha Estante) estão conectados no modo *Prototype* do Figma.

---

## 12. Sua Próxima Demanda — `[DEMANDA-02]` Identidade Visual + Wireframes + Protótipo no Figma

**Objetivo:** Materializar a identidade da **Lumen** e as telas do MVP no Figma para validarmos produto e UX antes de planejar a arquitetura técnica (Fase 2).

**Como recomendo você executar (em duas entregas curtas para não travar):**
1. **Passo 2A (Rápido):** Crie no Figma o **Brand Board + Design System base** (Logo Lumen, paleta, fontes, 1 card de livro e 1 botão no estilo *Neo-Brutalist Comic*) e **os wireframes** das telas principais. Me envie prints/imagens aqui para eu revisar antes de você finalizar todas as telas!
2. **Passo 2B:** Após meu feedback no Passo 2A, finalize as **7 telas em alta fidelidade + conexões de protótipo** no Figma.

> **Pergunta aberta de Tech Lead antes de você abrir o Figma:**  
> Como você decidiu usar **Inglês** nas rotas e no código (`DEC-04`), **a interface visível para o usuário final (textos dos botões, títulos e telas da Lumen) será em Português ou também em Inglês?** Confirme isso antes de desenhar os textos no Figma.
