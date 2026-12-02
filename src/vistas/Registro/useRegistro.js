// Crea la cuenta en el backend (POST /api/v1/auth/registro) con las reglas del cliente.

import { useState } from "react";
import { useFormulario } from "../../utilidades/useFormulario";
import {
    validarTexto,
    validarCorreo,
    validarContrasena,
    validarConfirmacion
} from "../../utilidades/validaciones";
import { useSesion } from "../../contexto/SesionContext";

// Cada regla recibe tambien todos los valores (para comparar la confirmacion).
const REGLAS = {
    nombres: (valor) => validarTexto(valor, "tu nombre", 50),
    apellidos: (valor) => validarTexto(valor, "tus apellidos", 100),
    correo: (valor) => validarCorreo(valor),
    contrasena: (valor) => validarContrasena(valor),
    confirmar: (valor, valores) => validarConfirmacion(valor, valores.contrasena)
};

const VALORES_INICIALES = {
    nombres: "",
    apellidos: "",
    correo: "",
    contrasena: "",
    confirmar: ""
};

export function useRegistro() {
    const { registrar } = useSesion();
    const [aviso, setAviso] = useState(null);
    const [enviando, setEnviando] = useState(false);

    const formulario = useFormulario(VALORES_INICIALES, REGLAS);

    async function enviar(evento) {
        evento.preventDefault();

        if (!formulario.validarTodo()) {
            setAviso({
                tipo: "danger",
                texto: "Revisa los campos marcados en rojo antes de continuar."
            });
            return;
        }

        const { nombres, apellidos, correo, contrasena } = formulario.valores;

        setEnviando(true);
        try {
            await registrar({
                nombres: nombres.trim(),
                apellidos: apellidos.trim(),
                correo: correo.trim(),
                contrasena
            });

            setAviso({
                tipo: "success",
                texto: `Cuenta creada correctamente, ${nombres.trim()}. Ya puedes iniciar sesion.`
            });
            formulario.limpiar();
        } catch (error) {
            setAviso({ tipo: "danger", texto: error.message });
        } finally {
            setEnviando(false);
        }
    }

    return { ...formulario, aviso, enviando, enviar };
}
