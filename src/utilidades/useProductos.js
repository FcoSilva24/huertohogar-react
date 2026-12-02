// Trae el catalogo del backend: productos, cargando y error.

import { useCallback, useEffect, useState } from "react";
import { productosApi } from "../servicios/huertoApi";

export function useProductos() {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    const recargar = useCallback(async () => {
        setCargando(true);
        setError(null);
        try {
            setProductos(await productosApi.listar());
        } catch (e) {
            setError(e.message);
        } finally {
            setCargando(false);
        }
    }, []);

    // useEffect: pide los productos al montar la vista.
    useEffect(() => {
        recargar();
    }, [recargar]);

    return { productos, cargando, error, recargar };
}
