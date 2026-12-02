// Rutas de la app. RutaProtegida cuida las privadas (con o sin roles).

import { Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./componentes/Navbar/Navbar";
import RutaProtegida from "./componentes/RutaProtegida/RutaProtegida";
import { ROLES } from "./contexto/SesionContext";
import Inicio from "./vistas/Inicio/Inicio";
import Catalogo from "./vistas/Catalogo/Catalogo";
import Carrito from "./vistas/Carrito/Carrito";
import Login from "./vistas/Login/Login";
import Registro from "./vistas/Registro/Registro";
import MisPedidos from "./vistas/MisPedidos/MisPedidos";
import AdminProductos from "./vistas/AdminProductos/AdminProductos";
import AdminUsuarios from "./vistas/AdminUsuarios/AdminUsuarios";

function App() {
    return (
        <>
            <Navbar />

            <Routes>
                {/* Publicas */}
                <Route path="/" element={<Inicio />} />
                <Route path="/catalogo" element={<Catalogo />} />
                <Route path="/carrito" element={<Carrito />} />
                <Route path="/login" element={<Login />} />
                <Route path="/registro" element={<Registro />} />

                {/* Requieren sesion iniciada */}
                <Route
                    path="/mis-pedidos"
                    element={
                        <RutaProtegida>
                            <MisPedidos />
                        </RutaProtegida>
                    }
                />

                {/* Requieren un rol especifico */}
                <Route
                    path="/admin/productos"
                    element={
                        <RutaProtegida roles={[ROLES.ADMIN, ROLES.VENDEDOR]}>
                            <AdminProductos />
                        </RutaProtegida>
                    }
                />
                <Route
                    path="/admin/pedidos"
                    element={
                        <RutaProtegida roles={[ROLES.ADMIN, ROLES.VENDEDOR]}>
                            <MisPedidos todos />
                        </RutaProtegida>
                    }
                />
                <Route
                    path="/admin/usuarios"
                    element={
                        <RutaProtegida roles={[ROLES.ADMIN]}>
                            <AdminUsuarios />
                        </RutaProtegida>
                    }
                />

                {/* Cualquier direccion que no exista vuelve al inicio */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </>
    );
}

export default App;
