import { screen, fireEvent } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import App from "../../App";
import { renderizar } from "../../test/renderizar";
import { iniciarSesionComo } from "../../test/apiSimulada";

function guardarCarrito(lineas) {
    localStorage.setItem("huertohogar.carrito", JSON.stringify(lineas));
}

const manzanas = {
    codigo: "FR001",
    nombre: "Manzanas Fuji",
    precio: 1200,
    imagen: "/img/manzana.jpg",
    stock: 150,
    cantidad: 2
};

describe("Vista Carrito", () => {
    it("con sesion, finalizar compra crea el pedido en el backend y vacia el carrito", async () => {
        iniciarSesionComo("CLIENTE");
        guardarCarrito([manzanas]);
        renderizar(<App />, { ruta: "/carrito" });

        // Espera a que se recupere la sesion
        await screen.findByText("Josefa");
        fireEvent.click(screen.getByRole("button", { name: "Finalizar compra" }));

        expect(
            await screen.findByText(/Pedido #1 confirmado. Total: .*4\.400/)
        ).toBeInTheDocument();
        expect(screen.getByText(/Tu carrito esta vacio/)).toBeInTheDocument();
    });
});
