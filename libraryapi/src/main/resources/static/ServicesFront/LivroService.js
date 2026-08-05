import { masterApi, RESOURCES } from "../LogicRequest/masterApi.js";

export class LivroService {
    constructor(apiClient) {
        this.api = apiClient;
        this.bookApi = apiClient.crudFor(RESOURCES.BOOK);
    }

    async listarTodos() {
        return this.bookApi.list();
    }

    async listarCategorias() {
        return this.api.get(`${RESOURCES.BOOK}/categorias`);
    }

    async listarAutores() {
        return this.api.get(RESOURCES.AUTHOR);
    }

    async buscarPorId(id) {
        return this.bookApi.get(id);
    }

    async criar(livro) {
        if (!livro.titulo || !livro.autor) {
            throw new Error("Título e autor são obrigatórios.");
        }

        return this.bookApi.create(livro);
    }

    async atualizar(id, livro) {
        return this.bookApi.update(id, livro);
    }

    async deletar(id) {
        return this.bookApi.remove(id);
    }
}

export const livroService = new LivroService(masterApi);

