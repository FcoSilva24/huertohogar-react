import { Link } from "react-router-dom";
import { formatearPrecio } from "../../utilidades/validaciones";
import { useMisPedidos } from "./useMisPedidos";
import "./MisPedidos.css";

function formatearFecha(textoIso) {
    return new Date(textoIso).toLocaleString("es-CL", {
        dateStyle: "short",
        timeStyle: "short"
    });
}

function MisPedidos({ todos = false }) {
    const { pedidos, cargando, error } = useMisPedidos(todos);

    return (
        <main className="container">
            <h2 className="txtPedidos mt-5 mb-3">{todos ? "Todos los pedidos" : "Mis pedidos"}</h2>

            {cargando && <p>Cargando pedidos...</p>}
            {error && <div className="alert alert-danger">{error}</div>}

            {!cargando && !error && pedidos.length === 0 && (
                <p>
                    Todavia no hay pedidos. {!todos && <Link to="/catalogo">Ir al catalogo</Link>}
                </p>
            )}

            {!cargando &&
                !error &&
                pedidos.map((pedido) => (
                    <article key={pedido.id} className="card mb-3 tarjetaPedido">
                        <div className="card-header d-flex flex-wrap justify-content-between gap-2">
                            <strong>Pedido #{pedido.id}</strong>
                            <span>{formatearFecha(pedido.fecha)}</span>
                            {todos && <span>{pedido.cliente}</span>}
                        </div>
                        <ul className="list-group list-group-flush">
                            {pedido.lineas.map((linea) => (
                                <li
                                    key={linea.codigo}
                                    className="list-group-item d-flex justify-content-between"
                                >
                                    <span>
                                        {linea.cantidad} x {linea.nombre}
                                    </span>
                                    <span>{formatearPrecio(linea.subtotal)}</span>
                                </li>
                            ))}
                        </ul>
                        <div className="card-footer text-end">
                            Envio: {pedido.envio === 0 ? "gratis" : formatearPrecio(pedido.envio)}
                            {" · "}
                            <strong>Total: {formatearPrecio(pedido.total)}</strong>
                        </div>
                    </article>
                ))}
        </main>
    );
}

export default MisPedidos;
