import { ROLES } from "../../contexto/SesionContext";
import { useAdminUsuarios } from "./useAdminUsuarios";
import "./AdminUsuarios.css";

function AdminUsuarios() {
    const {
        usuarios,
        cargando,
        aviso,
        porEliminar,
        setPorEliminar,
        cambiarRol,
        confirmarEliminar,
        esMiCuenta
    } = useAdminUsuarios();

    return (
        <main className="container">
            <h2 className="txtUsuarios mt-5 mb-3">Usuarios</h2>

            {aviso && <div className={`alert alert-${aviso.tipo}`}>{aviso.texto}</div>}
            {cargando && <p>Cargando usuarios...</p>}

            {!cargando && (
                <div className="table-responsive mb-5">
                    <table className="table align-middle tablaUsuarios">
                        <thead>
                            <tr>
                                <th>Nombre</th>
                                <th>Correo</th>
                                <th>Rol</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {usuarios.map((cuenta) => (
                                <tr key={cuenta.id}>
                                    <td>
                                        {cuenta.nombres} {cuenta.apellidos}
                                    </td>
                                    <td>{cuenta.correo}</td>
                                    <td>
                                        <select
                                            className="form-select form-select-sm"
                                            aria-label={`Rol de ${cuenta.correo}`}
                                            value={cuenta.rol}
                                            disabled={esMiCuenta(cuenta)}
                                            onChange={(e) => cambiarRol(cuenta, e.target.value)}
                                        >
                                            {Object.values(ROLES).map((rol) => (
                                                <option key={rol} value={rol}>
                                                    {rol}
                                                </option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className="text-end text-nowrap">
                                        {esMiCuenta(cuenta) ? (
                                            <span className="text-muted small">Tu cuenta</span>
                                        ) : porEliminar === cuenta.id ? (
                                            <>
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-danger me-1"
                                                    onClick={() => confirmarEliminar(cuenta)}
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
                                                onClick={() => setPorEliminar(cuenta.id)}
                                            >
                                                Eliminar
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </main>
    );
}

export default AdminUsuarios;
