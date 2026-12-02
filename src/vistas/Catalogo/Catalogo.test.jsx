import { screen, fireEvent } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Catalogo from "./Catalogo";
import { renderizar } from "../../test/renderizar";

async function dibujarCatalogo() {
    renderizar(<Catalogo />);
    await screen.findByText("8 productos");
}

describe("Vista Catalogo", () => {
    it("muestra un aviso mientras carga y luego los 8 productos", async () => {
        renderizar(<Catalogo />);
        expect(screen.getByText("Cargando productos...")).toBeInTheDocument();

        expect(await screen.findByText("8 productos")).toBeInTheDocument();
        expect(screen.getAllByRole("button", { name: "Agregar al carrito" })).toHaveLength(8);
    });

    it("filtra por categoria", async () => {
        await dibujarCatalogo();
        fireEvent.click(await screen.findByRole("button", { name: "Frutas Frescas" }));

        expect(screen.getByText("3 productos")).toBeInTheDocument();
        expect(screen.getByText("Manzanas Fuji")).toBeInTheDocument();
        expect(screen.queryByText("Palta Hass")).not.toBeInTheDocument();
    });

    it("filtra por el texto del buscador, sin importar mayusculas", async () => {
        await dibujarCatalogo();
        fireEvent.change(screen.getByLabelText("Buscar producto"), {
            target: { value: "PALTA" }
        });

        expect(screen.getByText("1 producto")).toBeInTheDocument();
        expect(screen.getByText("Palta Hass")).toBeInTheDocument();
    });

    it("avisa cuando ninguna busqueda coincide", async () => {
        await dibujarCatalogo();
        fireEvent.change(screen.getByLabelText("Buscar producto"), {
            target: { value: "chocolate" }
        });

        expect(screen.getByText("No encontramos productos con esa busqueda.")).toBeInTheDocument();
    });

    it("al agregar, la tarjeta confirma con 'Agregado!'", async () => {
        await dibujarCatalogo();
        fireEvent.click(screen.getAllByRole("button", { name: "Agregar al carrito" })[0]);

        expect(screen.getByRole("button", { name: "Agregado!" })).toBeInTheDocument();
        expect(JSON.parse(localStorage.getItem("huertohogar.carrito"))).toHaveLength(1);
    });

    it("muestra un error si el backend no responde", async () => {
        fetch.mockRejectedValue(new TypeError("Failed to fetch"));
        renderizar(<Catalogo />);

        expect(await screen.findByText(/No pudimos conectar con el servidor/)).toBeInTheDocument();
    });
});
