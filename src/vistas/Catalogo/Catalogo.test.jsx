import { screen, fireEvent } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Catalogo from "./Catalogo";
import { renderizar } from "../../test/renderizar";

async function dibujarCatalogo() {
    renderizar(<Catalogo />);
    await screen.findByText("8 productos");
}

describe("Vista Catalogo", () => {
    it("filtra por categoria", async () => {
        await dibujarCatalogo();
        fireEvent.click(await screen.findByRole("button", { name: "Frutas Frescas" }));

        expect(screen.getByText("3 productos")).toBeInTheDocument();
        expect(screen.getByText("Manzanas Fuji")).toBeInTheDocument();
        expect(screen.queryByText("Palta Hass")).not.toBeInTheDocument();
    });
});
