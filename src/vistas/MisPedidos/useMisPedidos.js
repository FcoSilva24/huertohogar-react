// todos = true: pedidos de todos los clientes (ADMINISTRADOR y VENDEDOR).

import { useEffect, useState } from "react";
import { pedidosApi } from "../../servicios/huertoApi";

export function useMisPedidos(todos) {
    const [pedidos, setPedidos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let vigente = true;
        setCargando(true);
        setError(null);

        const peticion = todos ? pedidosApi.todos() : pedidosApi.misPedidos();
        peticion
            .then((lista) => {
                if (vigente) setPedidos(lista);
            })
            .catch((e) => {
                if (vigente) setError(e.message);
            })
            .finally(() => {
                if (vigente) setCargando(false);
            });

        return () => {
            vigente = false;
        };
    }, [todos]);

    return { pedidos, cargando, error };
}
