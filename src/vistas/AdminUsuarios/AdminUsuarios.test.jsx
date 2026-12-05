import { screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, beforeEach } from "vitest";
import AdminUsuarios from "./AdminUsuarios";
import { renderizar } from "../../test/renderizar";
import { iniciarSesionComo } from "../../test/apiSimulada";

// Espera la tabla y la sesion del admin (marca su fila como "Tu cuenta")
async function dibujarComoAdmin() {
    renderizar(<AdminUsuarios />);
    await screen.findByText("Tu cuenta");
}

describe("Vista AdminUsuarios", () => {
    beforeEach(() => {
        iniciarSesionComo("ADMINISTRADOR");
    });

    it("cambia el rol de una cuenta (PUT)", async () => {
        await dibujarComoAdmin();

        fireEvent.change(screen.getByLabelText("Rol de cliente@gmail.com"), {
            target: { value: "VENDEDOR" }
        });

        expect(await screen.findByText("cliente@gmail.com ahora es VENDEDOR.")).toBeInTheDocument();
        await waitFor(() =>
            expect(screen.getByLabelText("Rol de cliente@gmail.com")).toHaveValue("VENDEDOR")
        );
    });
});
