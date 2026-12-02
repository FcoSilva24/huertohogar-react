// Los mismos datos que carga DatosIniciales.java.

export const CATEGORIAS_PRUEBA = [
    { codigo: "frutas", nombre: "Frutas Frescas" },
    { codigo: "verduras", nombre: "Verduras Organicas" },
    { codigo: "organicos", nombre: "Productos Organicos" }
];

function producto(codigo, nombre, categoria, precio, formato, stock, imagen) {
    const categoriaNombre = CATEGORIAS_PRUEBA.find((c) => c.codigo === categoria).nombre;
    return { codigo, nombre, categoria, categoriaNombre, precio, formato, stock, imagen };
}

export const PRODUCTOS_PRUEBA = [
    producto("FR001", "Manzanas Fuji", "frutas", 1200, "malla de 1 kilo", 150, "/img/manzana.jpg"),
    producto("FR002", "Platanos Cavendish", "frutas", 800, "kilo", 250, "/img/platano.jpg"),
    producto(
        "FR003",
        "Naranjas Valencia",
        "frutas",
        1000,
        "malla de 2 kilos",
        200,
        "/img/naranja.jpg"
    ),
    producto(
        "VR001",
        "Zanahorias organicas",
        "verduras",
        900,
        "malla de 1 kilo",
        100,
        "/img/zanahorias.jpg"
    ),
    producto("VR002", "Lechuga organica", "verduras", 790, "unidad", 80, "/img/lechuga.jpg"),
    producto("VR003", "Papas", "verduras", 1590, "malla de 2 kilos", 120, "/img/papa.jpg"),
    producto("PO001", "Tomates organicos", "organicos", 2490, "kilo", 60, "/img/tomate.jpg"),
    producto("PO002", "Palta Hass", "organicos", 3290, "malla de 1 kilo", 45, "/img/palta.jpg")
];

export const USUARIOS_PRUEBA = [
    {
        id: 1,
        nombres: "Francisco",
        apellidos: "Silva",
        correo: "admin@duoc.cl",
        contrasena: "admin123",
        rol: "ADMINISTRADOR"
    },
    {
        id: 2,
        nombres: "Francisca",
        apellidos: "Silva",
        correo: "vendedor@duoc.cl",
        contrasena: "venta123",
        rol: "VENDEDOR"
    },
    {
        id: 3,
        nombres: "Josefa",
        apellidos: "Munoz",
        correo: "cliente@gmail.com",
        contrasena: "cliente1",
        rol: "CLIENTE"
    }
];
