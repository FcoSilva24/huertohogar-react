import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import Login from "./Login";
import { SesionProvider } from "../../contexto/SesionContext";
import { leerTokens } from "../../servicios/tokens";

function dibujarLogin() {
    render(
        <MemoryRouter initialEntries={["/login"]}>
            <SesionProvider>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/catalogo" element={<p>Pagina del catalogo</p>} />
                </Routes>
            </SesionProvider>
        </MemoryRouter>
    );
}

function escribir(etiqueta, valor) {
    fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
}

function enviar() {
    fireEvent.click(screen.getByRole("button", { name: "Login" }));
}

describe("Vista Login", () => {
    it("con una cuenta de prueba guarda los tokens, da la bienvenida y lleva al catalogo", async () => {
        dibujarLogin();
        escribir(/^Correo/, "admin@duoc.cl");
        escribir(/^Contrasena/, "admin123");
        enviar();

        expect(
            await screen.findByText(/Bienvenido de vuelta, Francisco Silva/)
        ).toBeInTheDocument();
        expect(leerTokens().accessToken).toBe("token-ADMINISTRADOR");

        expect(
            await screen.findByText("Pagina del catalogo", {}, { timeout: 2000 })
        ).toBeInTheDocument();
    });
});
