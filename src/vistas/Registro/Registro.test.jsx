import { screen, fireEvent } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Registro from "./Registro";
import { renderizar } from "../../test/renderizar";

function escribir(etiqueta, valor) {
    fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
}

function llenarFormulario(datos = {}) {
    const valores = {
        nombres: "Ana",
        apellidos: "Perez Soto",
        correo: "ana@gmail.com",
        contrasena: "clave1",
        confirmar: "clave1",
        ...datos
    };
    escribir("Nombres", valores.nombres);
    escribir("Apellidos", valores.apellidos);
    escribir(/^Correo/, valores.correo);
    escribir(/^Contrasena/, valores.contrasena);
    escribir("Vuelva a escribir la contrasena", valores.confirmar);
}

function enviar() {
    fireEvent.click(screen.getByRole("button", { name: "Registrate" }));
}

describe("Vista Registro", () => {
    it("muestra los errores si se envia vacio", () => {
        renderizar(<Registro />);
        enviar();

        expect(screen.getByText("Ingresa tu nombre para continuar.")).toBeInTheDocument();
        expect(screen.getByText("Ingresa tus apellidos para continuar.")).toBeInTheDocument();
        expect(screen.getByText("Ingresa tu correo para continuar.")).toBeInTheDocument();
    });

    it("avisa si las contrasenas no coinciden", () => {
        renderizar(<Registro />);
        llenarFormulario({ confirmar: "otra1" });
        enviar();

        expect(screen.getByText("Las contrasenas no coinciden.")).toBeInTheDocument();
    });

    it("muestra el error del backend si el correo ya existe", async () => {
        renderizar(<Registro />);
        llenarFormulario({ correo: "admin@duoc.cl" });
        enviar();

        expect(
            await screen.findByText("Ya existe una cuenta registrada con ese correo.")
        ).toBeInTheDocument();
    });

    it("con datos correctos crea la cuenta en el backend y limpia el formulario", async () => {
        renderizar(<Registro />);
        llenarFormulario();
        enviar();

        expect(await screen.findByText(/Cuenta creada correctamente, Ana/)).toBeInTheDocument();
        expect(screen.getByLabelText("Nombres")).toHaveValue("");

        // La contrasena ya no queda guardada en el navegador.
        expect(fetch).toHaveBeenCalledWith(
            expect.stringContaining("/auth/registro"),
            expect.objectContaining({ method: "POST" })
        );
        const guardado = [];
        for (let i = 0; i < localStorage.length; i++) {
            guardado.push(localStorage.getItem(localStorage.key(i)));
        }
        expect(guardado.join(" ")).not.toContain("clave1");
    });
});
