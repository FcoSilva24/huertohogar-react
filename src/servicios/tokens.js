// Guarda los tokens en localStorage para que la sesion siga al recargar.
// No se guarda la contrasena ni el rol: el rol siempre lo confirma el backend.

export const CLAVE_TOKENS = "huertohogar.tokens";

export function leerTokens() {
    try {
        const guardado = localStorage.getItem(CLAVE_TOKENS);
        return guardado ? JSON.parse(guardado) : null;
    } catch (error) {
        console.warn("No se pudieron leer los tokens:", error);
        return null;
    }
}

export function guardarTokens({ accessToken, refreshToken }) {
    localStorage.setItem(CLAVE_TOKENS, JSON.stringify({ accessToken, refreshToken }));
}

export function borrarTokens() {
    localStorage.removeItem(CLAVE_TOKENS);
}
