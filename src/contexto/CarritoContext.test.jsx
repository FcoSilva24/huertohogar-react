import { renderHook, act } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { CarritoProvider, useCarritoContexto } from "./CarritoContext";
import { PRODUCTOS_PRUEBA as PRODUCTOS } from "../test/datosPrueba";

const palta = PRODUCTOS.find((p) => p.codigo === "PO002");

function usarCarrito() {
    return renderHook(() => useCarritoContexto(), { wrapper: CarritoProvider });
}

describe("CarritoContext", () => {
    it("no permite superar el stock", () => {
        const { result } = usarCarrito();
        act(() => result.current.agregar(palta, 50));

        expect(result.current.lineas[0].cantidad).toBe(palta.stock);
    });
});
