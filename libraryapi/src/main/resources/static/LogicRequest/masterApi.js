/*
 * Cliente HTTP simples da biblioteca.
 * Existe somente uma função para cada verbo HTTP.
 */

const API_BASE_URL = window.location.port === "8080"
    ? window.location.origin
    : "http://localhost:8080";

const READ_HEADERS = {
    Accept: "application/json",
};

const JSON_HEADERS = {
    Accept: "application/json",
    "Content-Type": "application/json",
};

export const RESOURCES = {
    BOOK: "Book",
    AUTHOR: "Author",
};

export class ApiError extends Error {
    constructor(status, message, data = null) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.data = data;
    }
}

function createUrl(resource, id) {
    const path = id === undefined || id === null
        ? resource
        : `${resource}/${id}`;

    return `${API_BASE_URL}/${path}`;
}

async function readResponse(response) {
    const text = await response.text();
    let data = null;

    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = text;
        }
    }

    if (!response.ok) {
        const message = typeof data === "object"
            ? data?.message || data?.error || response.statusText
            : response.statusText || String(data);

        throw new ApiError(response.status, message || `HTTP ${response.status}`, data);
    }

    return data;
}

async function get(resource, id) {
    const response = await fetch(createUrl(resource, id), {
        method: "GET",
        headers: READ_HEADERS,
    });

    return readResponse(response);
}

async function post(resource, data) {
    const response = await fetch(createUrl(resource), {
        method: "POST",
        headers: JSON_HEADERS,
        body: JSON.stringify(data),
    });

    return readResponse(response);
}

async function put(resource, id, data) {
    const response = await fetch(createUrl(resource, id), {
        method: "PUT",
        headers: JSON_HEADERS,
        body: JSON.stringify(data),
    });

    return readResponse(response);
}

async function patch(resource, id, data) {
    const response = await fetch(createUrl(resource, id), {
        method: "PATCH",
        headers: JSON_HEADERS,
        body: JSON.stringify(data),
    });

    return readResponse(response);
}

async function deleteItem(resource, id) {
    const response = await fetch(createUrl(resource, id), {
        method: "DELETE",
        headers: READ_HEADERS,
    });

    return readResponse(response);
}

export const masterApi = {
    get,
    post,
    put,
    patch,
    deleteItem,

    crudFor(resource) {
        return {
            list: () => get(resource),
            get: (id) => get(resource, id),
            create: (data) => post(resource, data),
            update: (id, data) => put(resource, id, data),
            patch: (id, data) => patch(resource, id, data),
            remove: (id) => deleteItem(resource, id),
        };
    },
};

export default masterApi;

