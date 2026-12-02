import { screen, fireEvent } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import App from "./App";
import { renderizar } from "./test/renderizar";

describe("App", () => {
    it("renderiza sin errores y muestra los destacados que llegan de la API", async () => {
        renderizar(<App />);
        expect(screen.getByText("Productos Destacados")).toBeInTheDocument();
        expect(await screen.findByText("Manzanas Fuji")).toBeInTheDocument();
    });

    it("muestra la barra de navegacion en todas las paginas", () => {
        renderizar(<App />, { ruta: "/login" });
        expect(screen.getByRole("link", { name: "Catalogo" })).toBeInTheDocument();
        expect(screen.getByText("Logeate")).toBeInTheDocument();
    });

    it("una direccion que no existe vuelve al inicio", () => {
        renderizar(<App />, { ruta: "/pagina-que-no-existe" });
        expect(screen.getByText("Productos Destacados")).toBeInTheDocument();
    });

    it("el contador del carrito en la barra sube al agregar un producto", async () => {
        const { container } = renderizar(<App />, { ruta: "/catalogo" });

        expect(container.querySelector(".contadorCarrito")).toBeNull();

        const botones = await screen.findAllByRole("button", { name: "Agregar al carrito" });
        fireEvent.click(botones[0]);

        expect(container.querySelector(".contadorCarrito")).toHaveTextContent("1");
    });
});
