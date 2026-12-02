// Filtra por categoria y busqueda en memoria, sin volver a pedir al backend.

import { useEffect, useMemo, useState } from "react";
import { useProductos } from "../../utilidades/useProductos";
import { categoriasApi } from "../../servicios/huertoApi";
import { useCarritoContexto } from "../../contexto/CarritoContext";

const TODAS = { valor: "todas", nombre: "Todas" };

export function useCatalogo() {
    const { agregar } = useCarritoContexto();
    const { productos, cargando, error } = useProductos();

    const [categorias, setCategorias] = useState([TODAS]);
    const [categoria, setCategoria] = useState("todas");
    const [busqueda, setBusqueda] = useState("");

    // Las categorias se piden una vez.
    useEffect(() => {
        categoriasApi
            .listar()
            .then((lista) =>
                setCategorias([
                    TODAS,
                    ...lista.map((item) => ({ valor: item.codigo, nombre: item.nombre }))
                ])
            )
            .catch(() => setCategorias([TODAS]));
    }, []);

    // useMemo: refiltra solo si cambian los productos, la categoria o la busqueda.
    const productosFiltrados = useMemo(() => {
        const texto = busqueda.trim().toLowerCase();

        return productos.filter((producto) => {
            const pasaCategoria = categoria === "todas" || producto.categoria === categoria;
            const pasaBusqueda = producto.nombre.toLowerCase().includes(texto);
            return pasaCategoria && pasaBusqueda;
        });
    }, [productos, categoria, busqueda]);

    return {
        categorias,
        categoria,
        setCategoria,
        busqueda,
        setBusqueda,
        productosFiltrados,
        cargando,
        error,
        agregar
    };
}
