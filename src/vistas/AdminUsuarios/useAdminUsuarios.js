// Lista usuarios, cambia roles y elimina cuentas (solo ADMINISTRADOR).

import { useCallback, useEffect, useState } from "react";
import { usuariosApi } from "../../servicios/huertoApi";
import { useSesion } from "../../contexto/SesionContext";

export function useAdminUsuarios() {
    const { usuario: yo } = useSesion();
    const [usuarios, setUsuarios] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [aviso, setAviso] = useState(null);
    const [porEliminar, setPorEliminar] = useState(null);

    const cargar = useCallback(async () => {
        setCargando(true);
        try {
            setUsuarios(await usuariosApi.listar());
        } catch (e) {
            setAviso({ tipo: "danger", texto: e.message });
        } finally {
            setCargando(false);
        }
    }, []);

    useEffect(() => {
        cargar();
    }, [cargar]);

    async function cambiarRol(cuenta, rol) {
        try {
            await usuariosApi.cambiarRol(cuenta.id, rol);
            setAviso({ tipo: "success", texto: `${cuenta.correo} ahora es ${rol}.` });
            await cargar();
        } catch (e) {
            setAviso({ tipo: "danger", texto: e.message });
        }
    }

    async function confirmarEliminar(cuenta) {
        try {
            await usuariosApi.eliminar(cuenta.id);
            setAviso({ tipo: "success", texto: `Cuenta ${cuenta.correo} eliminada.` });
            await cargar();
        } catch (e) {
            setAviso({ tipo: "danger", texto: e.message });
        } finally {
            setPorEliminar(null);
        }
    }

    // El administrador no puede cambiar ni borrar su propia cuenta.
    function esMiCuenta(cuenta) {
        return yo?.correo?.toLowerCase() === cuenta.correo.toLowerCase();
    }

    return {
        usuarios,
        cargando,
        aviso,
        porEliminar,
        setPorEliminar,
        cambiarRol,
        confirmarEliminar,
        esMiCuenta
    };
}
