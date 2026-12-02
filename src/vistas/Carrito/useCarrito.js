// Finalizar compra crea el pedido en el backend (POST /api/v1/pedidos).

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCarritoContexto } from "../../contexto/CarritoContext";
import { useSesion } from "../../contexto/SesionContext";
import { pedidosApi } from "../../servicios/huertoApi";
import { formatearPrecio } from "../../utilidades/validaciones";

export function useCarrito() {
    const { lineas, totales, cambiarCantidad, eliminar, vaciar } = useCarritoContexto();
    const { usuario } = useSesion();
    const navegar = useNavigate();

    const [aviso, setAviso] = useState(null);
    const [enviando, setEnviando] = useState(false);

    async function finalizarCompra() {
        if (lineas.length === 0) {
            setAviso({
                tipo: "info",
                texto: "Tu carrito esta vacio. Agrega productos desde el catalogo."
            });
            return;
        }

        // Comprar exige sesion: va al login y despues vuelve aqui.
        if (!usuario) {
            navegar("/login", { state: { desde: "/carrito" } });
            return;
        }

        setEnviando(true);
        try {
            const pedido = await pedidosApi.crear(lineas);
            vaciar();
            setAviso({
                tipo: "success",
                texto: `Pedido #${pedido.id} confirmado. Total: ${formatearPrecio(pedido.total)}.`
            });
        } catch (error) {
            setAviso({ tipo: "danger", texto: error.message });
        } finally {
            setEnviando(false);
        }
    }

    function vaciarCarrito() {
        vaciar();
        setAviso(null);
    }

    return {
        lineas,
        totales,
        aviso,
        enviando,
        cambiarCantidad,
        eliminar,
        vaciarCarrito,
        finalizarCompra
    };
}
