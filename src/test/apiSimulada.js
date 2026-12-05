// Reemplaza a fetch en las pruebas y responde como el backend
// Token simulado: "token-<ROL>" (iniciarSesionComo("CLIENTE") parte con sesion)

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

const SIN_PERMISO = { mensaje: "Tu perfil no tiene permiso para realizar esta accion." };

export function iniciarSesionComo(rol) {
    guardarTokens({ accessToken: `token-${rol}`, refreshToken: "refresco-simulado" });
}

export function crearFetchSimulado() {
    // Copias por prueba: lo que una prueba crea o borra no afecta a la siguiente
    let productos = PRODUCTOS_PRUEBA.map((p) => ({ ...p }));
    let usuarios = USUARIOS_PRUEBA.map((u) => ({ ...u }));
    const pedidos = [];

    return vi.fn(async (url, opciones = {}) => {
        const ruta = String(url).replace(/^.*\/api\/v1/, "");
        const metodo = opciones.method ?? "GET";
        const cuerpo = opciones.body ? JSON.parse(opciones.body) : null;
        const cabecera = opciones.headers?.Authorization ?? "";
        const rol = cabecera.startsWith("Bearer token-")
            ? cabecera.slice("Bearer token-".length)
            : null;
        const usuario = USUARIOS_PRUEBA.find((u) => u.rol === rol);
        const esAdmin = rol === "ADMINISTRADOR";

        if (metodo === "GET" && ruta === "/productos") {
            return responder(200, productos);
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
                refreshToken: "refresco-simulado",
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

        // La renovacion simulada siempre falla (para probar el cierre de sesion)
        if (metodo === "POST" && ruta === "/auth/refresh") {
            return responder(401, { mensaje: "Tu sesion expiro. Inicia sesion de nuevo." });
        }

        // Desde aqui todo exige token
        if (!usuario) {
            return responder(401, { mensaje: "Debes iniciar sesion para acceder a este recurso." });
        }

        if (metodo === "GET" && ruta === "/auth/yo") {
            return responder(200, sinContrasena(usuario));
        }
        if (metodo === "POST" && ruta === "/auth/logout") {
            return responder(204);
        }

        // Productos: crear, editar y eliminar solo el ADMINISTRADOR
        const rutaProducto = ruta.match(/^\/productos\/([^/]+)$/);

        if (metodo === "POST" && ruta === "/productos") {
            if (!esAdmin) return responder(403, SIN_PERMISO);
            if (productos.some((p) => p.codigo === cuerpo.codigo)) {
                return responder(409, {
                    mensaje: `Ya existe un producto con el codigo ${cuerpo.codigo}.`
                });
            }
            const categoria = CATEGORIAS_PRUEBA.find((c) => c.codigo === cuerpo.categoria);
            const nuevo = { ...cuerpo, categoriaNombre: categoria.nombre };
            productos = [...productos, nuevo];
            return responder(201, nuevo);
        }
        if (metodo === "PUT" && rutaProducto) {
            if (!esAdmin) return responder(403, SIN_PERMISO);
            const codigo = rutaProducto[1];
            const categoria = CATEGORIAS_PRUEBA.find((c) => c.codigo === cuerpo.categoria);
            const actualizado = { ...cuerpo, codigo, categoriaNombre: categoria.nombre };
            productos = productos.map((p) => (p.codigo === codigo ? actualizado : p));
            return responder(200, actualizado);
        }
        if (metodo === "DELETE" && rutaProducto) {
            if (!esAdmin) return responder(403, SIN_PERMISO);
            const producto = productos.find((p) => p.codigo === rutaProducto[1]);
            // Igual que el backend: un producto con ventas no se borra
            if (pedidos.some((pe) => pe.lineas.some((l) => l.codigo === producto.codigo))) {
                return responder(409, {
                    mensaje: `El producto ${producto.nombre} ya tiene ventas registradas. En vez de eliminarlo, deja su stock en 0.`
                });
            }
            productos = productos.filter((p) => p !== producto);
            return responder(204);
        }

        if (metodo === "POST" && ruta === "/pedidos") {
            if (rol === "VENDEDOR") return responder(403, SIN_PERMISO);
            const lineas = cuerpo.lineas.map(({ codigo, cantidad }) => {
                const p = productos.find((item) => item.codigo === codigo);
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
            const pedido = {
                id: pedidos.length + 1,
                fecha: "2026-11-20T10:00:00",
                cliente: usuario.correo,
                subtotal,
                envio,
                total: subtotal + envio,
                lineas
            };
            pedidos.push(pedido);
            return responder(201, pedido);
        }
        if (metodo === "GET" && ruta === "/pedidos/mis-pedidos") {
            return responder(
                200,
                pedidos.filter((p) => p.cliente === usuario.correo)
            );
        }
        if (metodo === "GET" && ruta === "/pedidos") {
            if (rol === "CLIENTE") return responder(403, SIN_PERMISO);
            return responder(200, pedidos);
        }

        // Usuarios: solo el ADMINISTRADOR
        const rutaRol = ruta.match(/^\/usuarios\/(\d+)\/rol$/);
        const rutaUsuario = ruta.match(/^\/usuarios\/(\d+)$/);

        if (ruta.startsWith("/usuarios") && !esAdmin) {
            return responder(403, SIN_PERMISO);
        }
        if (metodo === "GET" && ruta === "/usuarios") {
            return responder(200, usuarios.map(sinContrasena));
        }
        if (metodo === "PUT" && rutaRol) {
            const id = Number(rutaRol[1]);
            usuarios = usuarios.map((u) => (u.id === id ? { ...u, rol: cuerpo.rol } : u));
            return responder(200, sinContrasena(usuarios.find((u) => u.id === id)));
        }
        if (metodo === "DELETE" && rutaUsuario) {
            const cuenta = usuarios.find((u) => u.id === Number(rutaUsuario[1]));
            if (pedidos.some((p) => p.cliente === cuenta.correo)) {
                return responder(409, {
                    mensaje: `No se puede eliminar a ${cuenta.correo} porque tiene pedidos registrados.`
                });
            }
            usuarios = usuarios.filter((u) => u !== cuenta);
            return responder(204);
        }

        return responder(404, { mensaje: `Ruta no simulada: ${metodo} ${ruta}` });
    });
}
