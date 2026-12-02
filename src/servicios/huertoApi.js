// Una funcion por endpoint del backend (ver Swagger).

import { pedir } from "./api";

export const authApi = {
    login: (correo, contrasena) =>
        pedir("/auth/login", { metodo: "POST", cuerpo: { correo, contrasena }, conToken: false }),
    registrar: (datos) =>
        pedir("/auth/registro", { metodo: "POST", cuerpo: datos, conToken: false }),
    yo: () => pedir("/auth/yo"),
    logout: () => pedir("/auth/logout", { metodo: "POST", reintentar: false })
};

export const productosApi = {
    listar: () => pedir("/productos", { conToken: false }),
    crear: (producto) => pedir("/productos", { metodo: "POST", cuerpo: producto }),
    actualizar: (codigo, producto) =>
        pedir(`/productos/${codigo}`, { metodo: "PUT", cuerpo: producto }),
    eliminar: (codigo) => pedir(`/productos/${codigo}`, { metodo: "DELETE" })
};

export const categoriasApi = {
    listar: () => pedir("/categorias", { conToken: false })
};

export const pedidosApi = {
    // Solo viajan codigo y cantidad: el precio lo pone el backend.
    crear: (lineas) =>
        pedir("/pedidos", {
            metodo: "POST",
            cuerpo: { lineas: lineas.map(({ codigo, cantidad }) => ({ codigo, cantidad })) }
        }),
    misPedidos: () => pedir("/pedidos/mis-pedidos"),
    todos: () => pedir("/pedidos")
};

export const usuariosApi = {
    listar: () => pedir("/usuarios"),
    cambiarRol: (id, rol) => pedir(`/usuarios/${id}/rol`, { metodo: "PUT", cuerpo: { rol } }),
    eliminar: (id) => pedir(`/usuarios/${id}`, { metodo: "DELETE" })
};
