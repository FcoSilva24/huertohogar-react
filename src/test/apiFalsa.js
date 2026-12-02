// Reemplaza a fetch en las pruebas y responde como el backend.
// Token falso: "token-<ROL>" (iniciarSesionComo("CLIENTE") parte con sesion).

import { vi } from "vitest";
import { PRODUCTOS_PRUEBA, CATEGORIAS_PRUEBA, USUARIOS_PRUEBA } from "./datosPrueba";
import { guardarTokens } from "../servicios/tokens";

function responder(estado, datos = null) {
    return {
        ok: estado >= 200 && estado < 300,
        status: estado,
        json: async () => datos
    };
}

function sinContrasena({ contrasena, ...resto }) {
    return resto;
}

export function iniciarSesionComo(rol) {
    guardarTokens({ accessToken: `token-${rol}`, refreshToken: "refresco-falso" });
}

export function crearFetchFalso() {
    return vi.fn(async (url, opciones = {}) => {
        const ruta = String(url).replace(/^.*\/api\/v1/, "");
        const metodo = opciones.method ?? "GET";
        const cuerpo = opciones.body ? JSON.parse(opciones.body) : null;
        const cabecera = opciones.headers?.Authorization ?? "";
        const rol = cabecera.startsWith("Bearer token-")
            ? cabecera.slice("Bearer token-".length)
            : null;
        const usuario = USUARIOS_PRUEBA.find((u) => u.rol === rol);

        if (metodo === "GET" && ruta === "/productos") {
            return responder(200, PRODUCTOS_PRUEBA);
        }
        if (metodo === "GET" && ruta === "/categorias") {
            return responder(200, CATEGORIAS_PRUEBA);
        }

        if (metodo === "POST" && ruta === "/auth/login") {
            const cuenta = USUARIOS_PRUEBA.find(
                (u) =>
                    u.correo === cuerpo.correo.toLowerCase() && u.contrasena === cuerpo.contrasena
            );
            if (!cuenta) {
                return responder(401, {
                    mensaje: "Ese correo y contrasena no coinciden con ninguna cuenta registrada."
                });
            }
            return responder(200, {
                accessToken: `token-${cuenta.rol}`,
                refreshToken: "refresco-falso",
                tipo: "Bearer",
                expiraEnSegundos: 900,
                usuario: sinContrasena(cuenta)
            });
        }

        if (metodo === "POST" && ruta === "/auth/registro") {
            if (USUARIOS_PRUEBA.some((u) => u.correo === cuerpo.correo.toLowerCase())) {
                return responder(409, {
                    mensaje: "Ya existe una cuenta registrada con ese correo."
                });
            }
            return responder(201, {
                id: 99,
                nombres: cuerpo.nombres,
                apellidos: cuerpo.apellidos,
                correo: cuerpo.correo,
                rol: "CLIENTE"
            });
        }

        // La renovacion falsa siempre falla (para probar el cierre de sesion).
        if (metodo === "POST" && ruta === "/auth/refresh") {
            return responder(401, { mensaje: "Tu sesion expiro. Inicia sesion de nuevo." });
        }

        // Desde aqui todo exige token.
        if (!usuario) {
            return responder(401, { mensaje: "Debes iniciar sesion para acceder a este recurso." });
        }

        if (metodo === "GET" && ruta === "/auth/yo") {
            return responder(200, sinContrasena(usuario));
        }
        if (metodo === "POST" && ruta === "/auth/logout") {
            return responder(204);
        }

        if (metodo === "POST" && ruta === "/pedidos") {
            const lineas = cuerpo.lineas.map(({ codigo, cantidad }) => {
                const p = PRODUCTOS_PRUEBA.find((item) => item.codigo === codigo);
                return {
                    codigo,
                    nombre: p.nombre,
                    cantidad,
                    precioUnitario: p.precio,
                    subtotal: p.precio * cantidad
                };
            });
            const subtotal = lineas.reduce((suma, l) => suma + l.subtotal, 0);
            const envio = subtotal >= 20000 ? 0 : 2000;
            return responder(201, {
                id: 1,
                fecha: "2026-11-20T10:00:00",
                cliente: usuario.correo,
                subtotal,
                envio,
                total: subtotal + envio,
                lineas
            });
        }
        if (metodo === "GET" && ruta === "/pedidos/mis-pedidos") {
            return responder(200, []);
        }

        return responder(404, { mensaje: `Ruta no simulada: ${metodo} ${ruta}` });
    });
}
