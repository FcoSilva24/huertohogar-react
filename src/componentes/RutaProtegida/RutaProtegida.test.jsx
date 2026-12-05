import { screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import App from "../../App";
import { renderizar } from "../../test/renderizar";
import { iniciarSesionComo } from "../../test/apiSimulada";

describe("Rutas protegidas y restricciones por rol", () => {
    it("un CLIENTE que entra a la gestion de productos ve Acceso denegado", async () => {
        iniciarSesionComo("CLIENTE");
        renderizar(<App />, { ruta: "/admin/productos" });

        expect(await screen.findByText("Acceso denegado")).toBeInTheDocument();
    });
});
