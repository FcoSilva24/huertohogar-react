import "@testing-library/jest-dom";
import { afterEach, beforeEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import { crearFetchSimulado } from "./apiSimulada";

// Node 25+ trae su propio localStorage y tapa el de jsdom: se usa uno en memoria
function crearAlmacen() {
    let datos = new Map();
    return {
        get length() {
            return datos.size;
        },
        key: (indice) => [...datos.keys()][indice] ?? null,
        getItem: (clave) => (datos.has(clave) ? datos.get(clave) : null),
        setItem: (clave, valor) => {
            datos.set(String(clave), String(valor));
        },
        removeItem: (clave) => {
            datos.delete(clave);
        },
        clear: () => {
            datos = new Map();
        }
    };
}

for (const nombre of ["localStorage", "sessionStorage"]) {
    let actual;
    try {
        actual = globalThis[nombre];
    } catch {
        actual = undefined;
    }
    if (!actual || typeof actual.getItem !== "function") {
        Object.defineProperty(globalThis, nombre, {
            value: crearAlmacen(),
            configurable: true,
            writable: true
        });
    }
}

// Antes de cada prueba, fetch se reemplaza por la API simulada (mock)
beforeEach(() => {
    vi.stubGlobal("fetch", crearFetchSimulado());
});

afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.unstubAllGlobals();
});
