import { screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import MisPedidos from "./MisPedidos";
import { renderizar } from "../../test/renderizar";
import { iniciarSesionComo } from "../../test/apiSimulada";
import { pedidosApi } from "../../servicios/huertoApi";

// Deja una compra hecha por el cliente en la API simulada (mock)
async function comprarComoCliente(lineas) {
    iniciarSesionComo("CLIENTE");
    await pedidosApi.crear(lineas);
}

describe("Vista MisPedidos", () => {
    it("muestra cada pedido con su detalle, envio y total", async () => {
        // 2 x $1.200 = $2.400, mas $2.000 de envio = $4.400
        await comprarComoCliente([{ codigo: "FR001", cantidad: 2 }]);
        renderizar(<MisPedidos />);

        expect(await screen.findByText("Pedido #1")).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Mis pedidos" })).toBeInTheDocument();
        expect(screen.getByText("2 x Manzanas Fuji")).toBeInTheDocument();
        expect(screen.getByText(/Envio: .*2\.000/)).toBeInTheDocument();
        expect(screen.getByText(/Total: .*4\.400/)).toBeInTheDocument();
    });
});
