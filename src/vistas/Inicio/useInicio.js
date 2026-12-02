// Productos destacados (los 4 primeros) y agregar al carrito.

import { useMemo } from "react";
import { useProductos } from "../../utilidades/useProductos";
import { useCarritoContexto } from "../../contexto/CarritoContext";
import { useSesion } from "../../contexto/SesionContext";

export function useInicio() {
    const { agregar } = useCarritoContexto();
    const { usuario } = useSesion();
    const { productos, cargando, error } = useProductos();

    const destacados = useMemo(() => productos.slice(0, 4), [productos]);

    return { destacados, cargando, error, usuario, agregar };
}
