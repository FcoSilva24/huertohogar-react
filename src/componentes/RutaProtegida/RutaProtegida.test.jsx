import { screen, waitFor } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import App from "../../App";
import { renderizar } from "../../test/renderizar";
import { iniciarSesionComo } from "../../test/apiFalsa";
import { leerTokens, guardarTokens } from "../../servicios/tokens";

describe("Rutas protegidas y restricciones por rol", () => {
    it("sin sesion, una ruta privada redirige al login", async () => {
        renderizar(<App />, { ruta: "/mis-pedidos" });
        expect(await screen.findByText("Logeate")).toBeInTheDocument();
    });

    it("un CLIENTE que entra a la gestion de productos ve Acceso denegado", async () => {
        iniciarSesionComo("CLIENTE");
        renderizar(<App />, { ruta: "/admin/productos" });

        expect(await screen.findByText("Acceso denegado")).toBeInTheDocument();
    });

    it("el ADMINISTRADOR entra a la gestion de productos y puede eliminar", async () => {
        iniciarSesionComo("ADMINISTRADOR");
        renderizar(<App />, { ruta: "/admin/productos" });

        expect(
            await screen.findByRole("heading", { name: "Gestion de productos" })
        ).toBeInTheDocument();
        expect(await screen.findAllByRole("button", { name: "Eliminar" })).toHaveLength(8);
    });

    it("el VENDEDOR ve los productos pero no puede crear, editar ni eliminar", async () => {
        iniciarSesionComo("VENDEDOR");
        renderizar(<App />, { ruta: "/admin/productos" });

        await screen.findByText("Manzanas Fuji");
        expect(screen.queryByRole("button", { name: "Crear producto" })).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Editar" })).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Eliminar" })).not.toBeInTheDocument();
    });

    it("el VENDEDOR solo ve productos y pedidos en la barra", async () => {
        iniciarSesionComo("VENDEDOR");
        renderizar(<App />, { ruta: "/admin/productos" });

        expect(await screen.findByRole("link", { name: "Pedidos" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Gestion productos" })).toBeInTheDocument();
        expect(screen.queryByRole("link", { name: "Catalogo" })).not.toBeInTheDocument();
        expect(screen.queryByRole("link", { name: "Carrito" })).not.toBeInTheDocument();
    });

    it("el VENDEDOR no puede entrar a la gestion de usuarios", async () => {
        iniciarSesionComo("VENDEDOR");
        renderizar(<App />, { ruta: "/admin/usuarios" });

        expect(await screen.findByText("Acceso denegado")).toBeInTheDocument();
    });

    it("la barra muestra los enlaces segun el rol", async () => {
        iniciarSesionComo("CLIENTE");
        renderizar(<App />);

        expect(await screen.findByRole("link", { name: "Mis pedidos" })).toBeInTheDocument();
        expect(screen.queryByRole("link", { name: "Usuarios" })).not.toBeInTheDocument();
        expect(screen.queryByRole("link", { name: "Gestion productos" })).not.toBeInTheDocument();
        expect(screen.queryByRole("link", { name: "Login" })).not.toBeInTheDocument();
    });
});

describe("Persistencia de la sesion al recargar", () => {
    it("con tokens guardados, la sesion se recupera preguntando al backend", async () => {
        iniciarSesionComo("ADMINISTRADOR");
        renderizar(<App />);

        expect(await screen.findByText("Francisco")).toBeInTheDocument();
        expect(screen.getByText("ADMINISTRADOR")).toBeInTheDocument();
    });

    it("si el token fue alterado y no se puede renovar, la sesion se borra", async () => {
        guardarTokens({ accessToken: "token-INVENTADO", refreshToken: "refresco-falso" });
        renderizar(<App />);

        await waitFor(() => expect(leerTokens()).toBeNull());
        expect(screen.getByRole("link", { name: "Login" })).toBeInTheDocument();
    });
});
