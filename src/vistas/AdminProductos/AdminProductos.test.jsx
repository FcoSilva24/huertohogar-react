import { screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, beforeEach } from "vitest";
import AdminProductos from "./AdminProductos";
import { renderizar } from "../../test/renderizar";
import { iniciarSesionComo } from "../../test/apiSimulada";

// Espera la tabla, el formulario del admin y las categorias del select
async function dibujarComoAdmin() {
    renderizar(<AdminProductos />);
    await screen.findByText("Manzanas Fuji");
    await screen.findByRole("button", { name: "Crear producto" });
    await screen.findByRole("option", { name: "Verduras Organicas" });
}

function escribir(etiqueta, valor) {
    fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
}

function llenarProductoNuevo(codigo) {
    escribir("Codigo", codigo);
    escribir("Nombre", "Pepino");
    escribir("Categoria", "verduras");
    escribir("Precio", "990");
    escribir("Stock", "30");
    escribir("Formato", "unidad");
}

describe("Vista AdminProductos (CRUD del administrador)", () => {
    beforeEach(() => {
        iniciarSesionComo("ADMINISTRADOR");
    });

    it("crea un producto nuevo (POST) y aparece en la tabla", async () => {
        await dibujarComoAdmin();

        llenarProductoNuevo("vr004");
        fireEvent.click(screen.getByRole("button", { name: "Crear producto" }));

        expect(await screen.findByText("Producto Pepino creado.")).toBeInTheDocument();
        // El codigo se guarda en mayusculas
        expect(await screen.findByText("VR004")).toBeInTheDocument();
        expect(screen.getByLabelText("Codigo")).toHaveValue("");
    });
});
