# Guia de regras e evolução da Library API

> Documento de direcionamento baseado no projeto local e no projeto de referência:
> <https://github.com/cursodsousa/curso-spring-boot-especialista/tree/master/libraryapi>
>
> Referência analisada no commit `24e2424de0071da7381679d65214f6db45fc208d`
> de 8 de dezembro de 2025.

## 1. Objetivo do projeto

A Library API deve permitir administrar autores e livros de uma biblioteca.
O núcleo do sistema é:

- cadastrar, consultar, atualizar e excluir autores;
- cadastrar, consultar, atualizar e excluir livros;
- pesquisar livros usando diferentes filtros;
- validar regras de negócio antes de alterar o banco;
- controlar quais usuários podem realizar cada operação;
- retornar respostas HTTP consistentes para o front-end.

O projeto de referência é educacional. Ele serve como direção, mas não deve ser
copiado sem análise. Este guia separa as regras de negócio obrigatórias das
decisões técnicas que podem ser implementadas gradualmente.

## 2. Escopo principal

### 2.1 Autor

Campos de negócio:

| Campo | Tipo sugerido | Obrigatório | Regra |
| --- | --- | --- | --- |
| `nome` | `String` | Sim | Entre 2 e 100 caracteres |
| `dataNascimento` | `LocalDate` | Sim | Deve estar no passado |
| `nacionalidade` | `String` | Sim | Entre 2 e 50 caracteres |

Campos de controle:

| Campo | Finalidade |
| --- | --- |
| `id` | Identificador UUID |
| `dataCadastro` | Data e hora da criação |
| `dataAtualizacao` | Data e hora da última alteração |
| `usuario` | Usuário responsável pela criação/alteração |

Regras:

1. Não pode existir outro autor com a mesma combinação de nome, data de
   nascimento e nacionalidade.
2. Um autor que possui livros não pode ser excluído.
3. Somente o perfil `GERENTE` pode cadastrar, editar ou excluir autores.
4. Os perfis `OPERADOR` e `GERENTE` podem consultar autores.
5. A pesquisa deve aceitar, pelo menos, nome e nacionalidade.

### 2.2 Livro

Campos de negócio:

| Campo | Tipo sugerido | Obrigatório | Regra |
| --- | --- | --- | --- |
| `isbn` | `String` | Sim | ISBN válido e único |
| `titulo` | `String` | Sim | No máximo 150 caracteres |
| `dataPublicacao` | `LocalDate` | Sim | Não pode ser futura |
| `genero` | `GeneroLivro` | Definir | Deve ser um valor do enum |
| `preco` | `BigDecimal` | Condicional | Obrigatório a partir de 2020 |
| `autor` | `Autor` | Sim | Deve apontar para autor existente |

Campos de controle:

| Campo | Finalidade |
| --- | --- |
| `id` | Identificador UUID |
| `dataCadastro` | Data e hora da criação |
| `dataAtualizacao` | Data e hora da última alteração |
| `usuario` | Usuário responsável pela criação/alteração |

Regras:

1. Não pode existir mais de um livro com o mesmo ISBN.
2. A data de publicação não pode estar no futuro.
3. Livros publicados a partir de 2020 devem possuir preço.
4. O autor informado deve existir antes do cadastro do livro.
5. `OPERADOR` e `GERENTE` podem consultar, cadastrar, atualizar e excluir
   livros.
6. A consulta deve ser paginada e aceitar os filtros:
   - ISBN;
   - título;
   - nome do autor;
   - gênero;
   - ano de publicação.

### Decisão pendente sobre gênero

O arquivo de requisitos da referência diz que gênero é opcional, mas a entidade
da referência usa `nullable = false`. Essas duas definições entram em conflito.

Recomendação para este projeto: tratar `genero` como obrigatório, pois o front-end
usa o campo para filtragem. Essa decisão deve ser aplicada igualmente no DTO, na
entidade, na migration e no formulário.

## 3. Contrato HTTP desejado

O projeto local usa atualmente `/Book` e `/Author`, enquanto a referência usa
`/livros` e `/autores`. Não mantenha dois padrões ao mesmo tempo.

Antes de finalizar o CRUD, escolha um padrão. A recomendação é usar nomes em
português, minúsculos e no plural, como na referência. Se essa mudança for feita,
também será necessário atualizar `RESOURCES` no `masterApi.js`.

### Autores

| Método | Endpoint | Permissão | Resposta esperada |
| --- | --- | --- | --- |
| `POST` | `/autores` | `GERENTE` | `201 Created` e header `Location` |
| `GET` | `/autores/{id}` | `OPERADOR`, `GERENTE` | `200` ou `404` |
| `GET` | `/autores` | `OPERADOR`, `GERENTE` | `200` com lista |
| `PUT` | `/autores/{id}` | `GERENTE` | `204` ou `404` |
| `DELETE` | `/autores/{id}` | `GERENTE` | `204`, `404` ou `400` |

Filtros sugeridos:

```text
GET /autores?nome=Machado&nacionalidade=Brasileira
```

### Livros

| Método | Endpoint | Permissão | Resposta esperada |
| --- | --- | --- | --- |
| `POST` | `/livros` | `OPERADOR`, `GERENTE` | `201 Created` e header `Location` |
| `GET` | `/livros/{id}` | `OPERADOR`, `GERENTE` | `200` ou `404` |
| `GET` | `/livros` | `OPERADOR`, `GERENTE` | `200` com página |
| `PUT` | `/livros/{id}` | `OPERADOR`, `GERENTE` | `204` ou `404` |
| `DELETE` | `/livros/{id}` | `OPERADOR`, `GERENTE` | `204` ou `404` |

Exemplo de pesquisa:

```text
GET /livros?titulo=casmurro&genero=ROMANCE&ano-publicacao=1899&pagina=0&tamanho-pagina=10
```

### Categorias

O projeto local já possui `GET /Book/categorias`, utilizado pelo front-end.
Vale a pena manter uma rota equivalente mesmo que ela não exista na referência:

```text
GET /livros/categorias
```

Ela deve retornar somente os valores válidos do enum `GeneroLivro`.

## 4. DTOs necessários

Não receba nem devolva entidades JPA diretamente no controller. Use DTOs para
manter o contrato da API estável e evitar loops de serialização entre autor e
livros.

### Entrada de autor

```json
{
  "nome": "Machado de Assis",
  "dataNascimento": "1839-06-21",
  "nacionalidade": "Brasileira"
}
```

### Entrada de livro

O projeto de referência recebe o identificador do autor, e não o objeto inteiro:

```json
{
  "isbn": "9788535902819",
  "titulo": "Dom Casmurro",
  "dataPublicacao": "1899-12-15",
  "genero": "ROMANCE",
  "preco": 49.90,
  "idAutor": "uuid-do-autor"
}
```

Quando esse contrato for adotado, a função `buildBookPayload()` do front-end
deverá enviar `idAutor`. Atualmente ela envia um objeto `autor`.

### Saída de livro

```json
{
  "id": "uuid-do-livro",
  "isbn": "9788535902819",
  "titulo": "Dom Casmurro",
  "dataPublicacao": "1899-12-15",
  "genero": "ROMANCE",
  "preco": 49.90,
  "autor": {
    "id": "uuid-do-autor",
    "nome": "Machado de Assis",
    "dataNascimento": "1839-06-21",
    "nacionalidade": "Brasileira"
  }
}
```

## 5. Padrão de erros

Todos os endpoints devem retornar erros no mesmo formato:

```json
{
  "status": 422,
  "mensagem": "Erro de validação.",
  "erros": [
    {
      "campo": "preco",
      "mensagem": "O preço é obrigatório para livros publicados a partir de 2020."
    }
  ]
}
```

Status recomendados:

| Status | Quando usar |
| --- | --- |
| `400 Bad Request` | Operação de negócio não permitida |
| `401 Unauthorized` | Token ausente ou inválido |
| `403 Forbidden` | Usuário autenticado sem permissão |
| `404 Not Found` | Registro não encontrado |
| `409 Conflict` | Autor repetido ou ISBN duplicado |
| `422 Unprocessable Entity` | Campos inválidos |
| `500 Internal Server Error` | Erro inesperado sem detalhe técnico exposto |

O `masterApi.js` atual procura `message` ou `error`. Ao adotar o padrão acima,
ele também deverá procurar `mensagem` e poderá exibir a lista `erros`.

## 6. Estado atual do projeto local

### Já existe

- [x] Java 21.
- [x] Spring Boot Web.
- [x] Spring Data JPA.
- [x] PostgreSQL.
- [x] Entidades `Autor` e `Livro` relacionadas.
- [x] UUID como identificador.
- [x] Repository de autores e livros.
- [x] Listagem básica de livros.
- [x] Pesquisa básica de autores por nome.
- [x] Endpoint com valores de `GeneroLivro`.
- [x] CORS para o servidor do IntelliJ na porta `63342`.
- [x] Front-end para listar, filtrar, detalhar e preparar o CRUD.

### Existe parcialmente

- [~] Autor não possui `dataNascimento`.
- [~] A busca de livro recebe título, mas retorna `null` quando o filtro é usado.
- [~] O DTO de livro retorna somente `id`, `titulo` e nome do autor.
- [~] O front possui formulários de CRUD, mas o backend ainda não atende às
  operações.
- [~] Existem testes de repository, mas ainda não cobrem as regras de negócio e
  os controllers.
- [~] O CORS está preso a uma única origem de desenvolvimento.

### Ainda não existe

- [ ] CRUD completo de autores.
- [ ] CRUD completo de livros.
- [ ] DTOs completos de entrada e saída.
- [ ] Bean Validation.
- [ ] Validação de autor duplicado.
- [ ] Validação de ISBN duplicado.
- [ ] Regra de preço para livros publicados a partir de 2020.
- [ ] Bloqueio de data futura.
- [ ] Bloqueio da exclusão de autor que possui livros.
- [ ] Busca paginada e filtros combináveis de livros.
- [ ] Tratamento global e padronizado de erros.
- [ ] Auditoria.
- [ ] Usuários e perfis.
- [ ] Spring Security.
- [ ] Login e emissão de token.
- [ ] OpenAPI/Swagger.
- [ ] Migrations de banco.
- [ ] Configuração separada para desenvolvimento, teste e produção.
- [ ] Dockerfile da aplicação.
- [ ] Testes unitários e de integração suficientes.

## 7. Problemas atuais que devem ser corrigidos primeiro

1. `LivroService.searchLivros()` retorna `null` quando recebe um título.
   Uma API de consulta deve retornar uma lista, mesmo que vazia.
2. O contrato atual de livro é insuficiente para preencher detalhes, categoria,
   ISBN, data e preço no front-end.
3. O projeto usa `ddl-auto: create-drop` e `sql.init.mode: always`. Isso recria
   as tabelas e dados a cada inicialização. É útil para aprendizado inicial, mas
   não deve continuar quando houver dados importantes.
4. Usuário e senha do banco estão fixos no `application.yml`. Use variáveis de
   ambiente antes de publicar a aplicação.
5. O nome da aplicação está escrito como `name:libraryApi`. Em YAML, mantenha
   espaço após os dois-pontos: `name: libraryapi`.
6. Os packages usam nomes iniciados em maiúscula (`Controller`, `Model`,
   `Service`). A convenção Java é usar apenas minúsculas.
7. A injeção com `@Autowired` em atributos dificulta testes. Prefira injeção por
   construtor.
8. Existem textos com problemas de encoding, como `FicÃ§Ã£o`. Padronize todos os
   arquivos em UTF-8 antes de usar os valores do enum em banco e API.
9. O relacionamento de `Livro` usa cascade `PERSIST` e `MERGE` para `Autor`.
   Isso pode cadastrar ou alterar autor acidentalmente ao salvar um livro.
   Para o contrato com `idAutor`, busque o autor existente e associe-o sem
   cascade.

## 8. Roadmap recomendado

### Fase 0 — estabilizar a base

- [ ] Padronizar o projeto em Java 21 no Maven e na IDE.
- [ ] Corrigir encoding para UTF-8.
- [ ] Corrigir o `application.yml`.
- [ ] Mover credenciais do banco para variáveis de ambiente.
- [ ] Escolher e documentar o padrão das URLs.
- [ ] Definir se gênero será obrigatório.
- [ ] Trocar field injection por constructor injection nos arquivos tocados.

Critério de conclusão:

- aplicação inicia sem erro;
- banco conecta;
- `GET` de livros e autores continua funcionando;
- contrato escolhido está registrado neste guia e no front.

### Fase 1 — completar autores

- [ ] Adicionar `dataNascimento` à entidade e ao banco.
- [ ] Criar DTO de entrada e saída.
- [ ] Adicionar Bean Validation.
- [ ] Implementar `POST`, `GET/{id}`, `GET`, `PUT/{id}` e `DELETE/{id}`.
- [ ] Implementar filtros por nome e nacionalidade.
- [ ] Impedir autor duplicado.
- [ ] Impedir exclusão de autor com livros.
- [ ] Escrever testes das regras.

Critério de conclusão:

- CRUD de autor funciona pela API;
- duplicidade retorna `409`;
- exclusão com livros retorna `400`;
- campos inválidos retornam `422`.

### Fase 2 — completar livros e integrar o front

- [ ] Criar DTO de entrada com `idAutor`.
- [ ] Criar DTO de saída com os dados completos.
- [ ] Implementar `GET/{id}`, `POST`, `PUT/{id}` e `DELETE/{id}`.
- [ ] Validar existência do autor.
- [ ] Validar ISBN único.
- [ ] Validar data de publicação.
- [ ] Validar regra de preço a partir de 2020.
- [ ] Implementar busca por Specification e paginação.
- [ ] Manter o endpoint de categorias.
- [ ] Alterar o payload do formulário para o contrato final.
- [ ] Adaptar o front para ler uma resposta paginada.

Critério de conclusão:

- cadastro, edição e exclusão funcionam sem recarregar a página;
- detalhes exibem todos os campos;
- busca e categoria retornam dados do backend;
- a tela não depende de propriedades inventadas.

### Fase 3 — erros, banco e testes

- [ ] Criar exceções de negócio específicas.
- [ ] Criar `@RestControllerAdvice`.
- [ ] Padronizar os erros HTTP.
- [ ] Adicionar Flyway ou Liquibase.
- [ ] Substituir `create-drop` por migrations e `validate`.
- [ ] Criar perfil de teste com banco isolado.
- [ ] Testar validators e services com JUnit/Mockito.
- [ ] Testar controllers com MockMvc.
- [ ] Testar PostgreSQL com Testcontainers, se possível.

Critério de conclusão:

- migrations criam o banco do zero;
- testes não dependem de UUIDs fixos nem alteram o banco de desenvolvimento;
- erros são previsíveis para o front-end.

### Fase 4 — usuários, perfis e auditoria

- [ ] Criar entidade e repository de usuário.
- [ ] Armazenar senha com BCrypt.
- [ ] Definir os perfis `OPERADOR` e `GERENTE`.
- [ ] Adicionar Spring Security.
- [ ] Proteger endpoints por perfil.
- [ ] Implementar autenticação por token.
- [ ] Integrar login no front-end.
- [ ] Adicionar `dataCadastro`, `dataAtualizacao` e usuário responsável.

Critério de conclusão:

- requisições protegidas exigem autenticação;
- permissões de autor e livro seguem as regras;
- senhas nunca são armazenadas em texto puro;
- alterações possuem auditoria.

Não comece copiando todo o Authorization Server da referência. OAuth2, login
social e um servidor próprio de autorização são tópicos avançados. Primeiro
estabilize login, roles e proteção da API.

### Fase 5 — documentação e deploy

- [ ] Adicionar OpenAPI/Swagger.
- [ ] Criar perfis `development`, `test` e `production`.
- [ ] Configurar logs sem expor dados sensíveis.
- [ ] Adicionar Actuator apenas com endpoints necessários.
- [ ] Criar Dockerfile multi-stage.
- [ ] Criar Docker Compose para aplicação e PostgreSQL.
- [ ] Configurar secrets por variáveis de ambiente.
- [ ] Criar pipeline de build e testes.

Critério de conclusão:

- outra pessoa consegue iniciar o projeto seguindo o README;
- Swagger documenta autenticação, payloads e erros;
- imagem Docker inicia sem código ou credencial local.

## 9. Funcionalidades futuras além da referência

O projeto de referência não implementa empréstimo, devolução ou reserva. Essas
funcionalidades devem ser tratadas como uma segunda etapa do produto.

### Modelo recomendado

Não coloque simplesmente `disponivel` em `Livro` se a biblioteca puder ter mais
de uma cópia do mesmo título. Separe:

- `Livro`: dados bibliográficos, como ISBN, título e autor;
- `Exemplar`: cópia física ou digital que pode ser emprestada;
- `Leitor`: pessoa que realiza empréstimos;
- `Emprestimo`: exemplar, leitor, retirada, vencimento e devolução;
- `Reserva`: livro ou exemplar, leitor, data e posição na fila.

### Regras futuras possíveis

- [ ] Exemplar emprestado não pode ser emprestado novamente.
- [ ] Devolução encerra o empréstimo e libera o exemplar.
- [ ] Reserva deve respeitar ordem de solicitação.
- [ ] Leitor com atraso pode ser impedido de realizar novo empréstimo.
- [ ] Prazo de devolução deve ser configurável.
- [ ] Histórico de empréstimos não deve ser apagado.
- [ ] Exclusão de livro com histórico deve ser bloqueada ou substituída por
  inativação.
- [ ] Status deve ser derivado do exemplar e do empréstimo ativo.

Ordem sugerida para essa expansão:

1. exemplares;
2. leitores;
3. empréstimo e devolução;
4. disponibilidade;
5. reserva;
6. multas ou bloqueios, se fizerem parte do negócio.

## 10. O que não copiar sem correção

Alguns pontos da referência merecem revisão:

1. `AutorValidator` acessa o valor do `Optional` antes de confirmar que ele está
   presente durante uma atualização. Isso pode causar `NoSuchElementException`.
2. O requisito diz que gênero é opcional, mas a entidade o torna obrigatório.
3. O mapper de livro retorna autor `null` quando o ID não existe; é melhor
   retornar um erro de campo ou `404`.
4. Vários testes usam UUIDs fixos e o banco configurado na aplicação. Prefira
   dados criados pelo próprio teste e um banco isolado.
5. O Actuator da referência expõe todos os endpoints e é ignorado pela
   segurança. Isso não é adequado para produção.
6. As chaves RSA são geradas novamente a cada inicialização. Tokens antigos
   deixam de ser válidos após reiniciar o servidor.
7. O Dockerfile da referência declara `DATASOURCE_URL` duas vezes e não declara
   corretamente a variável da senha.

Use a referência para aprender padrões, não como uma especificação perfeita.

## 11. Próxima tarefa recomendada

A próxima entrega deve ser a Fase 1: CRUD completo de autores.

Ela é menor que o CRUD de livros e ensina os conceitos necessários:

- DTO;
- validação;
- mapper;
- service;
- regras de duplicidade;
- tratamento de erros;
- status HTTP;
- testes.

Depois disso, aplique o mesmo padrão em livros e conecte o front-end. Essa
sequência reduz retrabalho e mantém cada etapa compreensível.

## 12. Documentos relacionados

- `PENDENCIAS_API_PARA_FRONTEND.md`: contrato mínimo necessário para a tela
  atual.
- `GUIA_REGRAS_E_EVOLUCAO.md`: regras de negócio, arquitetura e roadmap geral.

