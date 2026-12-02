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
    it("muestra los errores si se envia vacio", () => {
        dibujarLogin();
        enviar();

        expect(screen.getByText(/Revisa los campos marcados/)).toBeInTheDocument();
        expect(screen.getByText("Ingresa tu correo para continuar.")).toBeInTheDocument();
        expect(screen.getByText("Ingresa una contrasena para continuar.")).toBeInTheDocument();
    });

    it("rechaza un correo de dominio no permitido sin llamar al backend", () => {
        dibujarLogin();
        escribir(/^Correo/, "ana@hotmail.com");
        escribir(/^Contrasena/, "1234");
        enviar();

        expect(screen.getByText(/Solo aceptamos correos/)).toBeInTheDocument();
        expect(fetch).not.toHaveBeenCalled();
    });

    it("muestra el mensaje del backend si las credenciales no existen", async () => {
        dibujarLogin();
        escribir(/^Correo/, "admin@duoc.cl");
        escribir(/^Contrasena/, "malaclave");
        enviar();

        expect(await screen.findByText(/no coinciden con ninguna cuenta/)).toBeInTheDocument();
        expect(leerTokens()).toBeNull();
    });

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
