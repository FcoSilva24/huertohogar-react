import { describe, it, expect } from "vitest";
import { validarCorreo } from "./validaciones";

describe("validarCorreo", () => {
    it("rechaza un dominio no permitido", () => {
        expect(validarCorreo("ana@hotmail.com")).toMatch(/Solo aceptamos correos/);
    });
});
