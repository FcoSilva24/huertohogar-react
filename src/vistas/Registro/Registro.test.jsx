import { screen, fireEvent } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Registro from "./Registro";
import { renderizar } from "../../test/renderizar";

function escribir(etiqueta, valor) {
    fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
}

function llenarFormulario() {
    escribir("Nombres", "Ana");
    escribir("Apellidos", "Perez Soto");
    escribir(/^Correo/, "ana@gmail.com");
    escribir(/^Contrasena/, "clave1");
    escribir("Vuelva a escribir la contrasena", "clave1");
}

function enviar() {
    fireEvent.click(screen.getByRole("button", { name: "Registrate" }));
}

describe("Vista Registro", () => {
    it("con datos correctos crea la cuenta en el backend y limpia el formulario", async () => {
        renderizar(<Registro />);
        llenarFormulario();
        enviar();

        expect(await screen.findByText(/Cuenta creada correctamente, Ana/)).toBeInTheDocument();
        expect(screen.getByLabelText("Nombres")).toHaveValue("");

        expect(fetch).toHaveBeenCalledWith(
            expect.stringContaining("/auth/registro"),
            expect.objectContaining({ method: "POST" })
        );

        // La contrasena no queda guardada en el navegador
        const guardado = [];
        for (let i = 0; i < localStorage.length; i++) {
            guardado.push(localStorage.getItem(localStorage.key(i)));
        }
        expect(guardado.join(" ")).not.toContain("clave1");
    });
});
