// Sesion global con JWT. Al recargar, pregunta al backend quien es (GET /auth/yo).

import { createContext, useContext, useEffect, useState } from "react";
import { authApi } from "../servicios/huertoApi";
import { EVENTO_SESION_EXPIRADA } from "../servicios/api";
import { CLAVE_TOKENS, leerTokens, guardarTokens, borrarTokens } from "../servicios/tokens";

// Mismos nombres que el enum Rol del backend.
export const ROLES = {
    ADMIN: "ADMINISTRADOR",
    VENDEDOR: "VENDEDOR",
    CLIENTE: "CLIENTE"
};

const SesionContext = createContext(null);

export function SesionProvider({ children }) {
    const [usuario, setUsuario] = useState(null);

    // Con tokens guardados, parte cargando hasta que el backend confirme.
    const [cargando, setCargando] = useState(() => leerTokens() !== null);

    // 1. Recupera la sesion al cargar o recargar la pagina.
    useEffect(() => {
        if (!leerTokens()) {
            return;
        }

        let vigente = true;
        authApi
            .yo()
            .then((datos) => {
                if (vigente) setUsuario(datos);
            })
            .catch(() => {
                if (vigente) setUsuario(null);
            })
            .finally(() => {
                if (vigente) setCargando(false);
            });

        // Si la vista se desmonta antes de la respuesta, se ignora.
        return () => {
            vigente = false;
        };
    }, []);

    // 2. api.js avisa cuando ya no pudo renovar el token.
    useEffect(() => {
        const alExpirar = () => setUsuario(null);
        window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
        return () => window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
    }, []);

    // 3. Si se cierra sesion en otra pestana, esta tambien se entera.
    useEffect(() => {
        function alCambiarOtraPestana(evento) {
            if (evento.key === CLAVE_TOKENS && evento.newValue === null) {
                setUsuario(null);
            }
        }
        window.addEventListener("storage", alCambiarOtraPestana);
        return () => window.removeEventListener("storage", alCambiarOtraPestana);
    }, []);

    async function iniciarSesion(correo, contrasena) {
        const respuesta = await authApi.login(String(correo).trim(), contrasena);
        guardarTokens(respuesta);
        setUsuario(respuesta.usuario);
        return respuesta.usuario;
    }

    async function cerrarSesion() {
        try {
            await authApi.logout();
        } catch {
            // Aunque el backend no responda, la sesion se cierra aqui.
        }
        borrarTokens();
        setUsuario(null);
    }

    function registrar(datos) {
        return authApi.registrar(datos);
    }

    // tieneRol(ROLES.ADMIN, ROLES.VENDEDOR): true si tiene alguno de esos roles.
    function tieneRol(...roles) {
        return Boolean(usuario) && roles.includes(usuario.rol);
    }

    const valor = { usuario, cargando, iniciarSesion, cerrarSesion, registrar, tieneRol };

    return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>;
}

export function useSesion() {
    const contexto = useContext(SesionContext);

    if (!contexto) {
        throw new Error("useSesion debe usarse dentro de SesionProvider.");
    }
    return contexto;
}
