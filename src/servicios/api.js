// Todas las llamadas al backend pasan por pedir():
// arma la URL, agrega el token, lo renueva si vencio (401) y maneja los errores.

import { leerTokens, guardarTokens, borrarTokens } from "./tokens";

export const URL_API = import.meta.env.VITE_API_URL ?? "http://localhost:8080/api/v1";

// SesionContext escucha este evento para cerrar la sesion.
export const EVENTO_SESION_EXPIRADA = "huertohogar:sesion-expirada";

export class ErrorApi extends Error {
    constructor(estado, mensaje, campos = {}) {
        super(mensaje);
        this.estado = estado;
        this.campos = campos;
    }
}

// Varias peticiones con 401 a la vez comparten una sola renovacion.
let renovacionEnCurso = null;

function renovarTokens() {
    const tokens = leerTokens();
    if (!tokens?.refreshToken) {
        return Promise.resolve(false);
    }

    if (!renovacionEnCurso) {
        renovacionEnCurso = fetch(`${URL_API}/auth/refresh`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refreshToken: tokens.refreshToken })
        })
            .then(async (respuesta) => {
                if (!respuesta.ok) {
                    return false;
                }
                guardarTokens(await respuesta.json());
                return true;
            })
            .catch(() => false)
            .finally(() => {
                renovacionEnCurso = null;
            });
    }
    return renovacionEnCurso;
}

// pedir(ruta, { metodo, cuerpo, conToken }): devuelve el JSON o null.
export async function pedir(
    ruta,
    { metodo = "GET", cuerpo, conToken = true, reintentar = true } = {}
) {
    const cabeceras = {};
    if (cuerpo !== undefined) {
        cabeceras["Content-Type"] = "application/json";
    }

    const tokens = conToken ? leerTokens() : null;
    if (tokens?.accessToken) {
        cabeceras.Authorization = `Bearer ${tokens.accessToken}`;
    }

    let respuesta;
    try {
        respuesta = await fetch(`${URL_API}${ruta}`, {
            method: metodo,
            headers: cabeceras,
            body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined
        });
    } catch {
        throw new ErrorApi(
            0,
            "No pudimos conectar con el servidor. Revisa que el backend este encendido."
        );
    }

    // 401: renueva el token una vez y repite la peticion.
    if (respuesta.status === 401 && tokens?.refreshToken && reintentar) {
        if (await renovarTokens()) {
            return pedir(ruta, { metodo, cuerpo, conToken, reintentar: false });
        }
        borrarTokens();
        window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA));
    }

    if (respuesta.status === 204) {
        return null;
    }

    const datos = await respuesta.json().catch(() => null);

    if (!respuesta.ok) {
        throw new ErrorApi(
            respuesta.status,
            datos?.mensaje ?? `El servidor respondio con el error ${respuesta.status}.`,
            datos?.campos
        );
    }
    return datos;
}
