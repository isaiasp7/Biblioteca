# Pendências da API para atender ao front-end

Este documento registra o que o backend ainda precisa oferecer para que todas as ações da tela `bibli.html` funcionem de forma persistente.

## O que funciona com a API atual

A tela usa somente os endpoints encontrados no projeto:

| Método | Endpoint | Uso no front-end |
| --- | --- | --- |
| `GET` | `/Book` | Lista os livros |
| `GET` | `/Book/categorias` | Preenche os campos e o filtro de categoria |
| `GET` | `/Author` | Preenche o campo de autor |

Atualmente, `GET /Book` retorna somente:

```json
{
  "id": "uuid",
  "titulo": "Nome do livro",
  "autor": "Nome do autor"
}
```

Por isso, a listagem e a pesquisa por título funcionam, mas categoria, ISBN, data de publicação e preço aparecem como não informados.

## Endpoints que ainda precisam ser implementados

O JavaScript já está preparado para chamar:

| Método | Endpoint | Resultado esperado |
| --- | --- | --- |
| `GET` | `/Book/{id}` | Retornar os dados completos de um livro |
| `POST` | `/Book` | Cadastrar um livro |
| `PUT` | `/Book/{id}` | Atualizar completamente um livro |
| `DELETE` | `/Book/{id}` | Excluir um livro |

Esses endpoints ainda não existem no `LivroController`. Enquanto isso, a tela mostrará o erro HTTP verdadeiro ao tentar cadastrar, editar ou excluir.

## Dados completos necessários na resposta de livro

Para detalhes, edição e filtro por categoria, a resposta de `GET /Book` e `GET /Book/{id}` deve incluir propriedades que já existem na entidade `Livro`:

```json
{
  "id": "uuid",
  "titulo": "Dom Casmurro",
  "isbn": "9788535902819",
  "autor": {
    "id": "uuid-do-autor",
    "nome": "Machado de Assis"
  },
  "dataPublicacao": "1899-12-15",
  "preco": 49.90,
  "genero": "Romance"
}
```

Não é necessário retornar toda a lista de livros do autor dentro de cada livro.

## Formato enviado atualmente pelo formulário

Enquanto não existir um DTO específico de entrada, o front-end envia o formato abaixo, baseado nas propriedades existentes da entidade `Livro`:

```json
{
  "titulo": "Dom Casmurro",
  "isbn": "9788535902819",
  "autor": {
    "id": "uuid-do-autor",
    "nome": "Machado de Assis"
  },
  "dataPublicacao": "1899-12-15",
  "preco": 49.90,
  "genero": "Romance"
}
```

Recomendação: criar um DTO de entrada para livro. Se o backend decidir receber apenas `autorId` em vez do objeto `autor`, ajuste somente a função `buildBookPayload()` em `bibli.js` depois que o contrato for definido.

## Regras e validações recomendadas no backend

- Validar `titulo` como obrigatório e com no máximo 120 caracteres.
- Validar `isbn` como obrigatório, único e com no máximo 20 caracteres.
- Validar a existência do autor informado.
- Validar `dataPublicacao` como obrigatória.
- Validar `preco` como zero ou positivo quando informado.
- Validar `genero` usando os valores existentes em `GeneroLivro`.
- Retornar `404` quando o livro ou autor não existir.
- Retornar `409` quando o ISBN já estiver cadastrado.
- Retornar `400` com uma mensagem clara para dados inválidos.
- Retornar `201` no cadastro, `200` na edição e `204` na exclusão.

## CORS

A configuração atual permite a origem `http://localhost:63342` e os métodos `GET`, `POST`, `PUT` e `DELETE`.

Se a tela for aberta pelo próprio Spring Boot em `http://localhost:8080/front-end/bibli.html`, front-end e API terão a mesma origem e o navegador não aplicará CORS.

Caso outro servidor ou outra porta seja usada no desenvolvimento, essa origem precisará ser adicionada ao `CorsConfig`.

## Funcionalidades futuras preparadas no layout

O cabeçalho possui uma área reservada para login e perfil. Os cards e o modal de detalhes exibem status apenas quando a API enviar `status` ou `disponivel`.

Ainda não foram criados botões ou chamadas para:

- login;
- perfil do usuário;
- empréstimo;
- devolução;
- reserva;
- controle de disponibilidade.

Essas funções devem ser adicionadas somente depois que seus modelos, regras e endpoints existirem no backend.

