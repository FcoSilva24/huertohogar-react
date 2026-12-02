// Valida el formulario y hace el login en el backend (POST /api/v1/auth/login).

import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useFormulario } from "../../utilidades/useFormulario";
import { validarCorreo, validarContrasena } from "../../utilidades/validaciones";
import { useSesion, ROLES } from "../../contexto/SesionContext";

const REGLAS = {
    correo: (valor) => validarCorreo(valor),
    contrasena: (valor) => validarContrasena(valor)
};

export function useLogin() {
    const navegar = useNavigate();
    const ubicacion = useLocation();
    const { iniciarSesion } = useSesion();
    const [aviso, setAviso] = useState(null);
    const [enviando, setEnviando] = useState(false);

    const formulario = useFormulario({ correo: "", contrasena: "" }, REGLAS);

    // Si vino desde una ruta protegida, vuelve a ella despues del login.
    const desde = ubicacion.state?.desde;

    async function enviar(evento) {
        evento.preventDefault();

        if (!formulario.validarTodo()) {
            setAviso({
                tipo: "danger",
                texto: "Revisa los campos marcados en rojo antes de continuar."
            });
            return;
        }

        setEnviando(true);
        try {
            const usuario = await iniciarSesion(
                formulario.valores.correo,
                formulario.valores.contrasena
            );

            setAviso({
                tipo: "success",
                texto: `Bienvenido de vuelta, ${usuario.nombres} ${usuario.apellidos}.`
            });

            const inicio = usuario.rol === ROLES.VENDEDOR ? "/admin/productos" : "/catalogo";
            setTimeout(() => navegar(desde ?? inicio, { replace: true }), 1200);
        } catch (error) {
            setAviso({ tipo: "danger", texto: error.message });
            setEnviando(false);
        }
    }

    return { ...formulario, aviso, enviando, enviar };
}
