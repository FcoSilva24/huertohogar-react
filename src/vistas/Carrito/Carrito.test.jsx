import { screen, fireEvent } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Carrito from "./Carrito";
import App from "../../App";
import { renderizar } from "../../test/renderizar";
import { iniciarSesionComo } from "../../test/apiFalsa";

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
    it("indica que el carrito esta vacio", () => {
        renderizar(<Carrito />);
        expect(screen.getByText(/Tu carrito esta vacio/)).toBeInTheDocument();
    });

    it("muestra los productos guardados y sus totales", () => {
        guardarCarrito([manzanas]);
        renderizar(<Carrito />);

        expect(screen.getByText("Manzanas Fuji")).toBeInTheDocument();
        expect(screen.getByText(/Subtotal: .*2\.400/)).toBeInTheDocument();
        expect(screen.getByText(/Envio: .*2\.000/)).toBeInTheDocument();
        expect(screen.getByText(/Total: .*4\.400/)).toBeInTheDocument();
    });

    it("quitar un producto lo saca de la tabla", () => {
        guardarCarrito([manzanas]);
        renderizar(<Carrito />);

        fireEvent.click(screen.getByRole("button", { name: "Quitar" }));
        expect(screen.getByText(/Tu carrito esta vacio/)).toBeInTheDocument();
    });

    it("finalizar compra con el carrito vacio muestra un aviso", () => {
        renderizar(<Carrito />);
        fireEvent.click(screen.getByRole("button", { name: "Finalizar compra" }));

        expect(screen.getByText(/Agrega productos desde el catalogo/)).toBeInTheDocument();
    });

    it("vaciar carrito elimina todas las lineas", () => {
        guardarCarrito([manzanas]);
        renderizar(<Carrito />);

        fireEvent.click(screen.getByRole("button", { name: "Vaciar carrito" }));
        expect(screen.getByText(/Tu carrito esta vacio/)).toBeInTheDocument();
    });

    it("sin sesion, finalizar compra lleva al login", async () => {
        guardarCarrito([manzanas]);
        renderizar(<App />, { ruta: "/carrito" });

        fireEvent.click(screen.getByRole("button", { name: "Finalizar compra" }));
        expect(await screen.findByText("Logeate")).toBeInTheDocument();
    });

    it("con sesion, finalizar compra crea el pedido en el backend y vacia el carrito", async () => {
        iniciarSesionComo("CLIENTE");
        guardarCarrito([manzanas]);
        renderizar(<App />, { ruta: "/carrito" });

        // Espera a que se recupere la sesion.
        await screen.findByText("Josefa");
        fireEvent.click(screen.getByRole("button", { name: "Finalizar compra" }));

        expect(
            await screen.findByText(/Pedido #1 confirmado. Total: .*4\.400/)
        ).toBeInTheDocument();
        expect(screen.getByText(/Tu carrito esta vacio/)).toBeInTheDocument();
    });
});
