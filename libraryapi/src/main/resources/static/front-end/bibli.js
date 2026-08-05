import { livroService } from "../ServicesFront/LivroService.js";

// Estado da aplicação
const state = {
    books: [],
    filteredBooks: [],
    categories: [],
    authors: [],
    searchTerm: "",
    selectedCategory: "",
    selectedBookId: null,
    editingBookId: null,
    loading: true,
};

// Elementos da página
const elements = {
    searchInput: document.getElementById("searchInput"),
    categoryFilter: document.getElementById("categoryFilter"),
    totalBooks: document.getElementById("totalBooks"),
    resultCount: document.getElementById("resultCount"),
    apiError: document.getElementById("apiError"),
    apiErrorText: document.getElementById("apiErrorText"),
    retryButton: document.getElementById("retryButton"),
    loadingState: document.getElementById("loadingState"),
    bookGrid: document.getElementById("bookGrid"),
    emptyState: document.getElementById("emptyState"),
    emptyMessage: document.getElementById("emptyMessage"),
    clearFiltersButton: document.getElementById("clearFiltersButton"),
    newBookButton: document.getElementById("newBookButton"),
    mobileNewBookButton: document.getElementById("mobileNewBookButton"),
    detailsDialog: document.getElementById("detailsDialog"),
    detailsTitle: document.getElementById("detailsTitle"),
    detailsCover: document.getElementById("detailsCover"),
    detailsAuthor: document.getElementById("detailsAuthor"),
    detailsCategory: document.getElementById("detailsCategory"),
    detailsIsbn: document.getElementById("detailsIsbn"),
    detailsDate: document.getElementById("detailsDate"),
    detailsPrice: document.getElementById("detailsPrice"),
    detailsId: document.getElementById("detailsId"),
    futureStatusArea: document.getElementById("futureStatusArea"),
    detailsStatus: document.getElementById("detailsStatus"),
    editFromDetailsButton: document.getElementById("editFromDetailsButton"),
    deleteFromDetailsButton: document.getElementById("deleteFromDetailsButton"),
    formDialog: document.getElementById("formDialog"),
    bookForm: document.getElementById("bookForm"),
    formEyebrow: document.getElementById("formEyebrow"),
    formTitle: document.getElementById("formTitle"),
    formError: document.getElementById("formError"),
    formErrorText: document.getElementById("formErrorText"),
    formSubmitButton: document.getElementById("formSubmitButton"),
    formSubmitText: document.getElementById("formSubmitText"),
    titleInput: document.getElementById("titleInput"),
    authorInput: document.getElementById("authorInput"),
    categoryInput: document.getElementById("categoryInput"),
    isbnInput: document.getElementById("isbnInput"),
    publicationDateInput: document.getElementById("publicationDateInput"),
    priceInput: document.getElementById("priceInput"),
    deleteDialog: document.getElementById("deleteDialog"),
    deleteBookName: document.getElementById("deleteBookName"),
    deleteError: document.getElementById("deleteError"),
    deleteErrorText: document.getElementById("deleteErrorText"),
    confirmDeleteButton: document.getElementById("confirmDeleteButton"),
    toastRegion: document.getElementById("toastRegion"),
};

// Utilitários
function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function debounce(callback, delay) {
    let timer;

    return (...args) => {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => callback(...args), delay);
    };
}

function getInitial(title) {
    const value = String(title ?? "").trim();
    return value ? value.charAt(0).toUpperCase() : "B";
}

function formatDate(value) {
    if (!value) return "Não informada";

    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return String(value);

    return new Intl.DateTimeFormat("pt-BR").format(date);
}

function formatPrice(value) {
    if (value === undefined || value === null || value === "") return "Não informado";

    const number = Number(value);
    if (Number.isNaN(number)) return String(value);

    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
    }).format(number);
}

function normalizeBook(book) {
    const authorObject = typeof book.autor === "object" && book.autor !== null ? book.autor : null;
    const authorName = authorObject?.nome ?? book.autor ?? "Autor não informado";
    const hasStatus = Object.hasOwn(book, "status") || Object.hasOwn(book, "disponivel");
    const status = Object.hasOwn(book, "status")
        ? book.status
        : book.disponivel === true
            ? "Disponível"
            : book.disponivel === false
                ? "Emprestado"
                : null;

    return {
        ...book,
        id: String(book.id ?? ""),
        titulo: String(book.titulo ?? "Livro sem título"),
        autorNome: String(authorName),
        autorId: String(authorObject?.id ?? book.autorId ?? ""),
        genero: book.genero ? String(book.genero) : "",
        isbn: book.isbn ? String(book.isbn) : "",
        dataPublicacao: book.dataPublicacao ? String(book.dataPublicacao) : "",
        preco: book.preco ?? "",
        hasStatus,
        status: status === null || status === undefined ? "" : String(status),
    };
}

function getBookById(id) {
    return state.books.find((book) => book.id === String(id));
}

function getErrorMessage(error) {
    if (error?.status === 404) return "Endpoint não encontrado na API.";
    if (error?.status === 405) return "Este método HTTP ainda não foi implementado na API.";
    if (error?.status === 409) return "Já existe um registro com estes dados.";
    if (error?.status >= 500) return "A API encontrou um erro interno ao processar a solicitação.";
    if (error?.message === "Failed to fetch") return "Não foi possível conectar à API. Verifique o servidor e o CORS.";
    return error?.message || "Não foi possível concluir a operação.";
}

// Notificações
function notify(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast${type === "error" ? " error" : ""}`;
    toast.textContent = message;
    elements.toastRegion.appendChild(toast);

    window.setTimeout(() => toast.remove(), 4200);
}

// Filtros
function applyFilters() {
    const search = state.searchTerm.trim().toLocaleLowerCase("pt-BR");

    state.filteredBooks = state.books.filter((book) => {
        const matchesTitle = book.titulo.toLocaleLowerCase("pt-BR").includes(search);
        const matchesCategory = !state.selectedCategory || book.genero === state.selectedCategory;
        return matchesTitle && matchesCategory;
    });
}

function clearFilters() {
    state.searchTerm = "";
    state.selectedCategory = "";
    elements.searchInput.value = "";
    elements.categoryFilter.value = "";
    renderCatalog();
    elements.searchInput.focus();
}

// Renderização
function renderCategoryOptions() {
    const currentFilter = elements.categoryFilter.value;
    const currentFormCategory = elements.categoryInput.value;
    const options = state.categories
        .map((category) => `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`)
        .join("");

    elements.categoryFilter.innerHTML = `<option value="">Todas as categorias</option>${options}`;
    elements.categoryInput.innerHTML = `<option value="">Selecione uma categoria</option>${options}`;
    elements.categoryFilter.value = currentFilter;
    elements.categoryInput.value = currentFormCategory;
}

function renderAuthorOptions() {
    const currentAuthor = elements.authorInput.value;
    const options = state.authors
        .map((author) => `<option value="${escapeHtml(author.id)}">${escapeHtml(author.nome)}</option>`)
        .join("");

    elements.authorInput.innerHTML = `<option value="">Selecione um autor</option>${options}`;
    elements.authorInput.value = currentAuthor;
}

function renderBookCard(book, index) {
    const darkClass = index % 4 === 1 || index % 4 === 2 ? " is-dark" : "";
    const category = book.genero || "Categoria não informada";
    const status = book.hasStatus && book.status
        ? `<span class="book-status">${escapeHtml(book.status)}</span>`
        : "";

    return `
        <article class="book-card${darkClass}" style="animation-delay: ${Math.min(index * 35, 210)}ms">
            <button class="book-card-button" type="button" data-action="details" data-id="${escapeHtml(book.id)}" aria-label="Ver detalhes de ${escapeHtml(book.titulo)}">
                <div class="book-visual">
                    <span class="book-letter">${escapeHtml(getInitial(book.titulo))}</span>
                </div>
                <div class="book-copy">
                    <span class="book-category">${escapeHtml(category)}</span>
                    <h3 class="book-title">${escapeHtml(book.titulo)}</h3>
                    <p class="book-author">${escapeHtml(book.autorNome)}</p>
                    ${status}
                </div>
            </button>
            <div class="book-actions" aria-label="Ações de ${escapeHtml(book.titulo)}">
                <button class="card-action" type="button" data-action="edit" data-id="${escapeHtml(book.id)}" aria-label="Editar ${escapeHtml(book.titulo)}" title="Editar">
                    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"></path></svg>
                </button>
                <button class="card-action danger" type="button" data-action="delete" data-id="${escapeHtml(book.id)}" aria-label="Excluir ${escapeHtml(book.titulo)}" title="Excluir">
                    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"></path></svg>
                </button>
            </div>
        </article>
    `;
}

function renderCatalog() {
    applyFilters();

    elements.totalBooks.textContent = state.books.length;
    elements.resultCount.textContent = state.loading
        ? "Carregando livros..."
        : `${state.filteredBooks.length} ${state.filteredBooks.length === 1 ? "livro encontrado" : "livros encontrados"}`;

    elements.loadingState.hidden = !state.loading;
    elements.bookGrid.hidden = state.loading || state.filteredBooks.length === 0;
    elements.emptyState.hidden = state.loading || state.filteredBooks.length > 0 || !elements.apiError.hidden;

    if (!state.loading) {
        elements.bookGrid.innerHTML = state.filteredBooks.map(renderBookCard).join("");
    }

    const hasFilters = Boolean(state.searchTerm || state.selectedCategory);
    elements.emptyMessage.textContent = hasFilters
        ? "Tente pesquisar por outro título ou alterar a categoria."
        : "O acervo ainda não possui livros cadastrados.";
    elements.clearFiltersButton.hidden = !hasFilters;
}

function renderDetails(book) {
    elements.detailsTitle.textContent = book.titulo;
    elements.detailsCover.querySelector("span").textContent = getInitial(book.titulo);
    elements.detailsAuthor.textContent = book.autorNome;
    elements.detailsCategory.textContent = book.genero || "Não informada";
    elements.detailsIsbn.textContent = book.isbn || "Não informado";
    elements.detailsDate.textContent = formatDate(book.dataPublicacao);
    elements.detailsPrice.textContent = formatPrice(book.preco);
    elements.detailsId.textContent = book.id || "Não informado";
    elements.futureStatusArea.hidden = !book.hasStatus;
    elements.detailsStatus.textContent = book.status || "Não informado";
}

// Modais
function openDialog(dialog) {
    if (!dialog.open) dialog.showModal();
}

function closeDialog(dialog) {
    if (dialog.open) dialog.close();
}

function openDetails(id) {
    const book = getBookById(id);
    if (!book) return;

    state.selectedBookId = book.id;
    renderDetails(book);
    openDialog(elements.detailsDialog);
}

function fillForm(book = null) {
    elements.bookForm.reset();
    clearFormErrors();

    if (!book) return;

    elements.titleInput.value = book.titulo;
    elements.isbnInput.value = book.isbn;
    elements.publicationDateInput.value = book.dataPublicacao;
    elements.priceInput.value = book.preco;
    elements.categoryInput.value = book.genero;

    const matchingAuthor = state.authors.find((author) =>
        String(author.id) === book.autorId || author.nome === book.autorNome
    );
    elements.authorInput.value = matchingAuthor?.id ?? "";
}

function openCreateForm() {
    state.editingBookId = null;
    elements.formEyebrow.textContent = "Novo registro";
    elements.formTitle.textContent = "Cadastrar livro";
    elements.formSubmitText.textContent = "Cadastrar livro";
    fillForm();
    openDialog(elements.formDialog);
    window.setTimeout(() => elements.titleInput.focus(), 0);
}

function openEditForm(id) {
    const book = getBookById(id);
    if (!book) return;

    state.editingBookId = book.id;
    elements.formEyebrow.textContent = "Editar registro";
    elements.formTitle.textContent = "Editar livro";
    elements.formSubmitText.textContent = "Salvar alterações";
    fillForm(book);
    closeDialog(elements.detailsDialog);
    openDialog(elements.formDialog);
}

function openDeleteConfirmation(id) {
    const book = getBookById(id);
    if (!book) return;

    state.selectedBookId = book.id;
    elements.deleteBookName.textContent = book.titulo;
    elements.deleteError.hidden = true;
    closeDialog(elements.detailsDialog);
    openDialog(elements.deleteDialog);
}

// Formulários
function clearFormErrors() {
    elements.formError.hidden = true;
    elements.bookForm.querySelectorAll(".field").forEach((field) => {
        field.classList.remove("has-error");
        field.querySelector(".field-error").textContent = "";
    });
}

function setFieldError(input, message) {
    const field = input.closest(".field");
    field.classList.add("has-error");
    field.querySelector(".field-error").textContent = message;
}

function validateForm() {
    clearFormErrors();
    let valid = true;

    const requiredFields = [
        [elements.titleInput, "Informe o título."],
        [elements.authorInput, "Selecione o autor."],
        [elements.categoryInput, "Selecione a categoria."],
        [elements.isbnInput, "Informe o ISBN."],
        [elements.publicationDateInput, "Informe a data de publicação."],
    ];

    requiredFields.forEach(([input, message]) => {
        if (!input.value.trim()) {
            setFieldError(input, message);
            valid = false;
        }
    });

    if (elements.priceInput.value && Number(elements.priceInput.value) < 0) {
        setFieldError(elements.priceInput, "O preço não pode ser negativo.");
        valid = false;
    }

    return valid;
}

function buildBookPayload() {
    const selectedAuthor = state.authors.find((author) => String(author.id) === elements.authorInput.value);

    return {
        titulo: elements.titleInput.value.trim(),
        isbn: elements.isbnInput.value.trim(),
        autor: selectedAuthor ? { id: selectedAuthor.id, nome: selectedAuthor.nome } : null,
        dataPublicacao: elements.publicationDateInput.value,
        preco: elements.priceInput.value ? Number(elements.priceInput.value) : null,
        genero: elements.categoryInput.value,
    };
}

function setButtonLoading(button, loading) {
    button.disabled = loading;
    button.classList.toggle("is-loading", loading);
}

async function submitBookForm(event) {
    event.preventDefault();

    if (!validateForm()) return;

    setButtonLoading(elements.formSubmitButton, true);
    elements.formError.hidden = true;
    const payload = buildBookPayload();

    try {
        if (state.editingBookId) {
            await livroService.atualizar(state.editingBookId, payload);
            notify("Livro atualizado com sucesso.");
        } else {
            await livroService.criar(payload);
            notify("Livro cadastrado com sucesso.");
        }

        closeDialog(elements.formDialog);
        await loadData();
    } catch (error) {
        console.error("Falha ao salvar livro:", error);
        elements.formErrorText.textContent = getErrorMessage(error);
        elements.formError.hidden = false;
    } finally {
        setButtonLoading(elements.formSubmitButton, false);
    }
}

async function confirmDelete() {
    const book = getBookById(state.selectedBookId);
    if (!book) return;

    setButtonLoading(elements.confirmDeleteButton, true);
    elements.deleteError.hidden = true;

    try {
        await livroService.deletar(book.id);
        closeDialog(elements.deleteDialog);
        notify("Livro excluído com sucesso.");
        await loadData();
    } catch (error) {
        console.error("Falha ao excluir livro:", error);
        elements.deleteErrorText.textContent = getErrorMessage(error);
        elements.deleteError.hidden = false;
    } finally {
        setButtonLoading(elements.confirmDeleteButton, false);
    }
}

// Chamadas da API
async function loadData() {
    state.loading = true;
    elements.apiError.hidden = true;
    renderCatalog();

    const [booksResult, categoriesResult, authorsResult] = await Promise.allSettled([
        livroService.listarTodos(),
        livroService.listarCategorias(),
        livroService.listarAutores(),
    ]);

    if (booksResult.status === "fulfilled") {
        const books = Array.isArray(booksResult.value) ? booksResult.value : [];
        state.books = books.map(normalizeBook);
    } else {
        state.books = [];
        elements.apiErrorText.textContent = getErrorMessage(booksResult.reason);
        elements.apiError.hidden = false;
    }

    if (categoriesResult.status === "fulfilled" && Array.isArray(categoriesResult.value)) {
        state.categories = [...new Set(categoriesResult.value.map(String))].sort((a, b) => a.localeCompare(b, "pt-BR"));
    } else {
        state.categories = [...new Set(state.books.map((book) => book.genero).filter(Boolean))];
    }

    if (authorsResult.status === "fulfilled" && Array.isArray(authorsResult.value)) {
        state.authors = authorsResult.value.map((author) => ({
            id: String(author.id ?? ""),
            nome: String(author.nome ?? "Autor sem nome"),
        }));
    } else {
        state.authors = [];
    }

    state.loading = false;
    renderCategoryOptions();
    renderAuthorOptions();
    renderCatalog();
}

// Eventos
const handleSearch = debounce((value) => {
    state.searchTerm = value;
    renderCatalog();
}, 280);

elements.searchInput.addEventListener("input", (event) => handleSearch(event.target.value));

elements.categoryFilter.addEventListener("change", (event) => {
    state.selectedCategory = event.target.value;
    renderCatalog();
});

elements.bookGrid.addEventListener("click", (event) => {
    const actionButton = event.target.closest("[data-action]");
    if (!actionButton) return;

    const { action, id } = actionButton.dataset;
    if (action === "details") openDetails(id);
    if (action === "edit") openEditForm(id);
    if (action === "delete") openDeleteConfirmation(id);
});

elements.newBookButton.addEventListener("click", openCreateForm);
elements.mobileNewBookButton.addEventListener("click", openCreateForm);
elements.retryButton.addEventListener("click", loadData);
elements.clearFiltersButton.addEventListener("click", clearFilters);
elements.bookForm.addEventListener("submit", submitBookForm);
elements.confirmDeleteButton.addEventListener("click", confirmDelete);

elements.editFromDetailsButton.addEventListener("click", () => openEditForm(state.selectedBookId));
elements.deleteFromDetailsButton.addEventListener("click", () => openDeleteConfirmation(state.selectedBookId));

document.querySelectorAll("[data-close-dialog]").forEach((button) => {
    button.addEventListener("click", () => closeDialog(document.getElementById(button.dataset.closeDialog)));
});

document.querySelectorAll("dialog").forEach((dialog) => {
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) closeDialog(dialog);
    });
});

document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        elements.searchInput.focus();
    }
});

loadData();

