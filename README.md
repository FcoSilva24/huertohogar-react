# Huerto Hogar — Tienda online en React

Frontend de Huerto Hogar para DSY1104 (Duoc UC). Empezó como la migración a React del sitio de la
Evaluación 1 y en la unidad 3 se conectó al backend `huertohogar-backend` (Spring Boot con MySQL en AWS RDS)
mediante una API REST con autenticación JWT.

## Cómo ejecutarlo

Necesitas Node.js 18 o superior y el **backend encendido** en `http://localhost:8080`
(instrucciones en su propio README).

```bash
npm install     # instala las dependencias (solo la primera vez)
npm run dev     # levanta el servidor de desarrollo
```

Se abre en `http://localhost:5173`.

La dirección del backend está en `.env.development` (npm run dev) y `.env.production` (npm run build).

Para el despliegue en AWS, `npm run build` usa `.env.production`, que apunta a `/api`: Nginx entrega el
frontend y reenvía `/api` al backend en la misma instancia. Para probar ese build en tu PC, deja el
backend corriendo y usa `npm run preview` (tiene un proxy a `localhost:8080`). Los pasos completos
están en `DESPLIEGUE.md` del backend.

Otros comandos:

```bash
npm run build     # genera la versión de producción en dist/
npm run preview   # revisa esa versión compilada
npm run test      # ejecuta las pruebas unitarias con Vitest (no necesitan el backend)
npm run coverage  # ejecuta las pruebas y reporta la cobertura
```

## Cuentas de prueba

Las crea el backend la primera vez que arranca.

| Correo | Contraseña | Rol | Qué puede hacer |
|---|---|---|---|
| admin@duoc.cl | admin123 | ADMINISTRADOR | Todo: productos (incluido eliminar), usuarios, todos los pedidos |
| vendedor@duoc.cl | venta123 | VENDEDOR | Ver productos y todos los pedidos (sin editar) |
| cliente@gmail.com | cliente1 | CLIENTE | Comprar y ver sus pedidos |

También existen `tomas.rojas@duoc.cl` / `venta456` (vendedor) y cuatro clientes más: `camila.fuentes@gmail.com` / `camila1`, `benjamin.castro@gmail.com` / `benja123`, `valentina.soto@duoc.cl` / `vale1234` y `carolina.perez@profesor.duoc.cl` / `profe123`.

También puedes crear una cuenta en la página de registro; nace con rol CLIENTE.

## Estructura

Cada vista mantiene sus **tres archivos separados**: el marcado, los estilos y la lógica.

```
src/
├── main.jsx                  Punto de entrada: monta React y carga Bootstrap
├── App.jsx                   Rutas de la aplicación (públicas, con sesión y por rol)
├── estilos/global.css        Paleta, tipografías y estilos compartidos
│
├── servicios/                Comunicación con el backend
│   ├── api.js                Función pedir(): URL base, token, renovación y errores
│   ├── huertoApi.js          Una función por endpoint (auth, productos, pedidos, usuarios)
│   └── tokens.js             Guarda y borra los tokens JWT en localStorage
│
├── vistas/                   Una carpeta por vista, con 3 archivos cada una
│   ├── Inicio/  Catalogo/  Carrito/  Login/  Registro/
│   ├── MisPedidos/           Historial (requiere sesión)
│   ├── AdminProductos/       CRUD del catálogo (ADMINISTRADOR; el VENDEDOR solo mira)
│   └── AdminUsuarios/        Roles y cuentas (solo ADMINISTRADOR)
│
├── componentes/              Piezas reutilizables, con su jsx y su css
│   ├── Navbar/               Barra con enlaces filtrados por rol
│   ├── RutaProtegida/        Bloquea vistas sin sesión o sin el rol necesario
│   ├── TarjetaProducto/      Una tarjeta del catálogo
│   ├── CampoTexto/           Un campo de formulario con su error
│   └── FilaCarrito/          Una fila de la tabla del carrito
│
├── contexto/                 Estado compartido por toda la aplicación
│   ├── CarritoContext.jsx    Carrito, totales y persistencia
│   └── SesionContext.jsx     Usuario conectado, login, logout y recuperación al recargar
│
├── datos/reglasEnvio.js      Costo de envío para mostrar totales (el backend recalcula)
├── utilidades/
│   ├── validaciones.js       Reglas de validación (funciones puras)
│   ├── useFormulario.js      Hook propio que maneja cualquier formulario
│   └── useProductos.js       Hook que trae el catálogo desde la API
└── test/                     Configuración de Vitest y API simulada (mock) para las pruebas
```

## Qué corresponde a qué

| Versión anterior | Versión React |
|---|---|
| `inicio/home.html` | `vistas/Inicio/Inicio.jsx` |
| `inicio/style-home.css` | `vistas/Inicio/Inicio.css` |
| `inicio/functions-home.js` | `vistas/Inicio/useInicio.js` |
| `catalogo/catalogo.html` + sus 8 tarjetas escritas a mano | `vistas/Catalogo/Catalogo.jsx` + `componentes/TarjetaProducto` |
| `carrito/carrito.html` + filas de ejemplo | `vistas/Carrito/Carrito.jsx` + `componentes/FilaCarrito` |
| `login/functions-login.js` y `register/functions-regis.js` | `useLogin.js`, `useRegistro.js` y `utilidades/validaciones.js` |
| El `<header>` repetido en las 5 páginas | `componentes/Navbar` |
| Las funciones del carrito repetidas en 3 archivos | `contexto/CarritoContext.jsx` |

## Cómo se gestionan propiedades y estado

Esto es lo que evalúa el indicador IE2.1.2, conviene tenerlo claro para la presentación.

**Propiedades (props).** Un componente recibe datos de quien lo usa y no sabe nada del resto
de la aplicación. `TarjetaProducto` recibe `producto` y `onAgregar`: dibuja lo que le pasen y
avisa cuando el usuario presiona, sin saber qué es un carrito. `CampoTexto` recibe `valor`,
`error`, `tocado` y las funciones `onChange` y `onBlur`. `FilaCarrito` recibe `linea`,
`onCambiarCantidad` y `onEliminar`.

**Estado local (useState).** Cada componente guarda lo que solo a él le importa. `Navbar`
guarda si el menú está desplegado, lo que antes hacía el JavaScript de Bootstrap.
`TarjetaProducto` guarda si acaba de mostrarse el mensaje "Agregado!". `Catalogo` guarda la
categoría elegida y el texto buscado.

**Estado compartido (Context).** El carrito lo usan la barra de navegación, el catálogo y la
vista del carrito. En vez de que cada página lea `localStorage` por su cuenta, como pasaba
antes, vive en un solo lugar y todos ven lo mismo al instante.

**Efectos (useEffect).** `CarritoContext` guarda el carrito en el navegador cada vez que
cambia. `TarjetaProducto` usa un temporizador y lo limpia cuando el componente desaparece.

**Cálculos memorizados (useMemo).** Los totales del carrito y la lista filtrada del catálogo
se recalculan solo cuando cambian sus datos, no en cada redibujado.

## Diseño responsivo

Bootstrap 5 se importa una sola vez en `main.jsx`. Se usa su sistema de columnas
(`col-6 col-md-4 col-lg-3` en las tarjetas: dos por fila en teléfono, tres en tablet y cuatro
en escritorio), la barra de navegación que se colapsa bajo 992 px, `table-responsive` en el
carrito y `row` / `col-md-6` en los formularios. Sobre esa base, cada archivo CSS propio
aplica la paleta y las tipografías del caso.

## Pruebas unitarias

Vitest + Testing Library + jsdom, configurados en `vite.config.js` y `src/test/setup.js`.

Las pruebas no llaman al backend real: `src/test/apiSimulada.js` reemplaza a `fetch` y responde como
lo haría la API, con los mismos datos de prueba. Así se pueden correr sin Spring Boot ni MySQL.
`RutaProtegida.test.jsx` comprueba las restricciones por rol y la persistencia de la sesión.

## Cambios respecto a la versión anterior

**Corregido en la migración**

- Los dos campos del registro que compartían el mismo `id` ahora son componentes
  independientes, así que ambos se validan.
- Las etiquetas quedaron asociadas a sus campos mediante `htmlFor`.
- El `<body>` que aparecía anidado dentro de otro `<body>` desapareció: ahora hay un solo
  `index.html`.
- Las cajas de login y registro ya no usan `position: absolute`, que las sacaba del flujo de
  la página.
- El carrito dejó de depender de que las páginas compartan el mismo origen: al ser una sola
  aplicación, el problema de "agrego en el catálogo y el carrito aparece vacío" no existe.

**Agregado**

- Filtro por categoría y buscador en el catálogo. Las categorías ya estaban en el HTML
  anterior como atributo `data-cat`, pero no había botones que las usaran.
- Botón para vaciar el carrito y para cerrar sesión desde la barra.

**Agregado en la unidad 3 (integración con el backend)**

- Catálogo, categorías, registro e inicio de sesión desde la API REST.
- Sesión con JWT: token de acceso + token de renovación, recuperación al recargar la página y
  cierre de sesión que anula los tokens en el servidor.
- Rutas protegidas por rol, enlaces de la barra según el rol y acciones restringidas (solo el
  administrador ve Eliminar).
- Finalizar compra crea un pedido real; vista Mis pedidos.
- Paneles de gestión de productos y de usuarios.

**Pendiente**

- Footer en las páginas.
- Vista de detalle de producto, blogs, sección Nosotros y contacto.
