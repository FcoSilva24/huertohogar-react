// Panel del catalogo: el ADMINISTRADOR crea, edita y elimina; el VENDEDOR solo mira.

import CampoTexto from "../../componentes/CampoTexto/CampoTexto";
import { formatearPrecio } from "../../utilidades/validaciones";
import { useAdminProductos } from "./useAdminProductos";
import "./AdminProductos.css";

function AdminProductos() {
    const {
        valores,
        errores,
        tocados,
        manejarCambio,
        manejarBlur,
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
    } = useAdminProductos();

    const propsCampo = (id) => ({
        id,
        valor: valores[id],
        error: errores[id],
        tocado: tocados[id],
        onChange: manejarCambio,
        onBlur: manejarBlur
    });

    const errorCategoria = tocados.categoria && errores.categoria;

    return (
        <main className="container">
            <h2 className="txtAdmin mt-5 mb-3">Gestion de productos</h2>

            {aviso && <div className={`alert alert-${aviso.tipo}`}>{aviso.texto}</div>}

            {puedeEditar && (
                <section className="sctAdmin mb-4">
                    <h4>{codigoEditando ? `Editando ${codigoEditando}` : "Nuevo producto"}</h4>

                    <form onSubmit={guardar} noValidate>
                        <div className="row">
                            <div className="col-md-3">
                                {/* El codigo es la llave primaria: no se edita. */}
                                <fieldset disabled={Boolean(codigoEditando)}>
                                    <CampoTexto
                                        {...propsCampo("codigo")}
                                        etiqueta="Codigo"
                                        maxLength={10}
                                    />
                                </fieldset>
                            </div>
                            <div className="col-md-5">
                                <CampoTexto
                                    {...propsCampo("nombre")}
                                    etiqueta="Nombre"
                                    maxLength={100}
                                />
                            </div>
                            <div className="col-md-4 mb-3">
                                <label htmlFor="categoria" className="form-label">
                                    Categoria
                                </label>
                                <select
                                    id="categoria"
                                    className={`form-select ${errorCategoria ? "is-invalid" : ""}`}
                                    value={valores.categoria}
                                    onChange={(e) => manejarCambio("categoria", e.target.value)}
                                    onBlur={() => manejarBlur("categoria")}
                                >
                                    <option value="">Elige una categoria</option>
                                    {categorias.map((c) => (
                                        <option key={c.codigo} value={c.codigo}>
                                            {c.nombre}
                                        </option>
                                    ))}
                                </select>
                                {errorCategoria && (
                                    <div className="invalid-feedback">{errores.categoria}</div>
                                )}
                            </div>
                        </div>

                        <div className="row">
                            <div className="col-md-3">
                                <CampoTexto
                                    {...propsCampo("precio")}
                                    etiqueta="Precio"
                                    tipo="number"
                                />
                            </div>
                            <div className="col-md-3">
                                <CampoTexto
                                    {...propsCampo("stock")}
                                    etiqueta="Stock"
                                    tipo="number"
                                />
                            </div>
                            <div className="col-md-3">
                                <CampoTexto
                                    {...propsCampo("formato")}
                                    etiqueta="Formato"
                                    placeholder="kilo, unidad..."
                                    maxLength={50}
                                />
                            </div>
                            <div className="col-md-3">
                                <CampoTexto
                                    {...propsCampo("imagen")}
                                    etiqueta="Imagen"
                                    placeholder="/img/manzana.jpg"
                                    maxLength={255}
                                />
                            </div>
                        </div>

                        <button type="submit" className="btn botonVerde me-2" disabled={guardando}>
                            {codigoEditando ? "Guardar cambios" : "Crear producto"}
                        </button>
                        {codigoEditando && (
                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={cancelarEdicion}
                            >
                                Cancelar
                            </button>
                        )}
                    </form>
                </section>
            )}

            <section className="mb-5">
                {cargando && <p>Cargando productos...</p>}
                {error && <div className="alert alert-danger">{error}</div>}

                {!cargando && !error && (
                    <div className="table-responsive">
                        <table className="table align-middle tablaAdmin">
                            <thead>
                                <tr>
                                    <th>Codigo</th>
                                    <th>Nombre</th>
                                    <th>Categoria</th>
                                    <th>Precio</th>
                                    <th>Stock</th>
                                    {puedeEditar && <th></th>}
                                </tr>
                            </thead>
                            <tbody>
                                {productos.map((p) => (
                                    <tr key={p.codigo}>
                                        <td>{p.codigo}</td>
                                        <td>{p.nombre}</td>
                                        <td>{p.categoriaNombre}</td>
                                        <td>{formatearPrecio(p.precio)}</td>
                                        <td>{p.stock}</td>
                                        {/* Solo el ADMINISTRADOR ve Editar y Eliminar */}
                                        {puedeEditar && (
                                            <td className="text-end text-nowrap">
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-success me-2"
                                                    onClick={() => editar(p)}
                                                >
                                                    Editar
                                                </button>

                                                {porEliminar === p.codigo ? (
                                                    <>
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-danger me-1"
                                                            onClick={() =>
                                                                confirmarEliminar(p.codigo)
                                                            }
                                                        >
                                                            Confirmar
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-secondary"
                                                            onClick={() => setPorEliminar(null)}
                                                        >
                                                            No
                                                        </button>
                                                    </>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-danger"
                                                        onClick={() => setPorEliminar(p.codigo)}
                                                    >
                                                        Eliminar
                                                    </button>
                                                )}
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </main>
    );
}

export default AdminProductos;
