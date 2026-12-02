// Menu de la app. Cada enlace dice quien puede verlo.

import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useCarritoContexto } from "../../contexto/CarritoContext";
import { useSesion, ROLES } from "../../contexto/SesionContext";
import "./Navbar.css";

// Enlaces del menu y quien puede ver cada uno.
const ENLACES = [
    { ruta: "/", texto: "Home", tienda: true },
    { ruta: "/catalogo", texto: "Catalogo", tienda: true },
    { ruta: "/carrito", texto: "Carrito", tienda: true },
    { ruta: "/mis-pedidos", texto: "Mis pedidos", tienda: true, requiereSesion: true },
    { ruta: "/admin/productos", texto: "Gestion productos", roles: [ROLES.ADMIN, ROLES.VENDEDOR] },
    { ruta: "/admin/pedidos", texto: "Pedidos", roles: [ROLES.ADMIN, ROLES.VENDEDOR] },
    { ruta: "/admin/usuarios", texto: "Usuarios", roles: [ROLES.ADMIN] },
    { ruta: "/login", texto: "Login", soloInvitado: true },
    { ruta: "/registro", texto: "Registrate", soloInvitado: true }
];

// Decide si el usuario actual puede ver el enlace.
export function puedeVerEnlace(enlace, usuario) {
    // El vendedor solo ve productos y pedidos, no la tienda.
    if (enlace.tienda && usuario?.rol === ROLES.VENDEDOR) {
        return false;
    }
    if (enlace.soloInvitado) {
        return !usuario;
    }
    if (enlace.requiereSesion) {
        return Boolean(usuario);
    }
    if (enlace.roles) {
        return Boolean(usuario) && enlace.roles.includes(usuario.rol);
    }
    return true;
}

function Navbar() {
    const [abierto, setAbierto] = useState(false);
    const { totales } = useCarritoContexto();
    const { usuario, cerrarSesion } = useSesion();
    const navegar = useNavigate();

    function cerrarMenu() {
        setAbierto(false);
    }

    async function salir() {
        cerrarMenu();
        await cerrarSesion();
        navegar("/");
    }

    const enlacesVisibles = ENLACES.filter((enlace) => puedeVerEnlace(enlace, usuario));

    return (
        <header>
            <nav className="navbar navbar-expand-lg barraNav">
                <div className="container-fluid">
                    <Link
                        className="navbar-brand d-flex align-items-center gap-2"
                        to="/"
                        onClick={cerrarMenu}
                    >
                        <img src="/img/logo.png" alt="Logo de Huerto Hogar" height="60" />
                        Huerto Hogar
                    </Link>

                    <button
                        className="navbar-toggler"
                        type="button"
                        aria-expanded={abierto}
                        aria-label="Abrir el menu"
                        onClick={() => setAbierto((valor) => !valor)}
                    >
                        <span className="navbar-toggler-icon"></span>
                    </button>

                    <div className={`collapse navbar-collapse ${abierto ? "show" : ""}`}>
                        <div className="navbar-nav">
                            {enlacesVisibles.map((enlace) => (
                                <NavLink
                                    key={enlace.ruta}
                                    to={enlace.ruta}
                                    end={enlace.ruta === "/"}
                                    className={({ isActive }) =>
                                        `nav-link ${isActive ? "active" : ""}`
                                    }
                                    onClick={cerrarMenu}
                                >
                                    {enlace.texto}
                                    {enlace.ruta === "/carrito" && totales.cantidadTotal > 0 && (
                                        <span className="contadorCarrito badge bg-success ms-1">
                                            {totales.cantidadTotal}
                                        </span>
                                    )}
                                </NavLink>
                            ))}
                        </div>

                        {usuario && (
                            <div className="ms-lg-auto d-flex align-items-center gap-2 datosSesion">
                                <span className="nombreUsuario">{usuario.nombres}</span>
                                <span className="badge bg-secondary rolUsuario">{usuario.rol}</span>
                                <button
                                    type="button"
                                    className="btn btn-sm btn-outline-success"
                                    onClick={salir}
                                >
                                    Cerrar sesion
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </nav>
        </header>
    );
}

export default Navbar;
