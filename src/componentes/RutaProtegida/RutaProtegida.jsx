// Protege una vista: espera la sesion, pide login o revisa el rol.
// La seguridad real esta en el backend (401/403).

import { Link, Navigate, useLocation } from "react-router-dom";
import { useSesion } from "../../contexto/SesionContext";

function RutaProtegida({ roles, children }) {
    const { usuario, cargando } = useSesion();
    const ubicacion = useLocation();

    if (cargando) {
        return (
            <main className="container mt-5">
                <p className="text-center">Verificando tu sesion...</p>
            </main>
        );
    }

    if (!usuario) {
        return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />;
    }

    if (roles && !roles.includes(usuario.rol)) {
        return (
            <main className="container mt-5">
                <div className="alert alert-danger">
                    <h4 className="alert-heading">Acceso denegado</h4>
                    <p className="mb-0">
                        Tu perfil ({usuario.rol}) no tiene permiso para ver esta pagina.{" "}
                        <Link to="/">Volver al inicio</Link>
                    </p>
                </div>
            </main>
        );
    }

    return children;
}

export default RutaProtegida;
