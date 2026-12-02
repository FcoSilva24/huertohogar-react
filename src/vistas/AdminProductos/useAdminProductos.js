// CRUD desde el panel: listar, crear (POST), editar (PUT) y eliminar (DELETE).

import { useEffect, useState } from "react";
import { useProductos } from "../../utilidades/useProductos";
import { useFormulario } from "../../utilidades/useFormulario";
import { categoriasApi, productosApi } from "../../servicios/huertoApi";
import { useSesion, ROLES } from "../../contexto/SesionContext";
import { validarTexto, validarEntero, validarSeleccion } from "../../utilidades/validaciones";

const VALORES_INICIALES = {
    codigo: "",
    nombre: "",
    categoria: "",
    precio: "",
    formato: "",
    stock: "",
    imagen: ""
};

const REGLAS = {
    codigo: (valor) => validarTexto(valor, "el codigo", 10),
    nombre: (valor) => validarTexto(valor, "el nombre", 100),
    categoria: (valor) => validarSeleccion(valor, "una categoria"),
    precio: (valor) => validarEntero(valor, "el precio", 1),
    formato: (valor) => validarTexto(valor, "el formato", 50),
    stock: (valor) => validarEntero(valor, "el stock", 0)
};

export function useAdminProductos() {
    const { productos, cargando, error, recargar } = useProductos();
    const { tieneRol } = useSesion();
    const formulario = useFormulario(VALORES_INICIALES, REGLAS);

    const [categorias, setCategorias] = useState([]);
    // null = creando; un codigo = editando ese producto.
    const [codigoEditando, setCodigoEditando] = useState(null);
    const [porEliminar, setPorEliminar] = useState(null);
    const [aviso, setAviso] = useState(null);
    const [guardando, setGuardando] = useState(false);

    // Solo el ADMINISTRADOR crea, edita y elimina.
    const puedeEditar = tieneRol(ROLES.ADMIN);

    useEffect(() => {
        categoriasApi
            .listar()
            .then(setCategorias)
            .catch(() => setCategorias([]));
    }, []);

    function editar(producto) {
        setCodigoEditando(producto.codigo);
        setAviso(null);
        formulario.establecerValores({
            ...producto,
            precio: String(producto.precio),
            stock: String(producto.stock),
            imagen: producto.imagen ?? ""
        });
    }

    function cancelarEdicion() {
        setCodigoEditando(null);
        formulario.limpiar();
    }

    async function guardar(evento) {
        evento.preventDefault();

        if (!formulario.validarTodo()) {
            setAviso({ tipo: "danger", texto: "Revisa los campos marcados en rojo." });
            return;
        }

        const v = formulario.valores;
        const producto = {
            codigo: v.codigo.trim().toUpperCase(),
            nombre: v.nombre.trim(),
            categoria: v.categoria,
            precio: Number(v.precio),
            formato: v.formato.trim(),
            stock: Number(v.stock),
            imagen: v.imagen.trim() || null
        };

        setGuardando(true);
        try {
            if (codigoEditando) {
                await productosApi.actualizar(codigoEditando, producto);
                setAviso({ tipo: "success", texto: `Producto ${producto.nombre} actualizado.` });
            } else {
                await productosApi.crear(producto);
                setAviso({ tipo: "success", texto: `Producto ${producto.nombre} creado.` });
            }
            cancelarEdicion();
            await recargar();
        } catch (e) {
            setAviso({ tipo: "danger", texto: e.message });
        } finally {
            setGuardando(false);
        }
    }

    async function confirmarEliminar(codigo) {
        try {
            await productosApi.eliminar(codigo);
            setAviso({ tipo: "success", texto: `Producto ${codigo} eliminado.` });
            if (codigoEditando === codigo) {
                cancelarEdicion();
            }
            await recargar();
        } catch (e) {
            setAviso({ tipo: "danger", texto: e.message });
        } finally {
            setPorEliminar(null);
        }
    }

    return {
        ...formulario,
        productos,
        cargando,
        error,
        categorias,
        codigoEditando,
        porEliminar,
        setPorEliminar,
        aviso,
        guardando,
        puedeEditar,
        editar,
        cancelarEdicion,
        guardar,
        confirmarEliminar
    };
}
