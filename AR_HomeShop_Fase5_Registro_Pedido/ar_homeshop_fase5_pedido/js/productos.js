const API_URL = "http://127.0.0.1:5000/api";

const PRODUCTOS_LOCALES = [
  {
    codigo: "P001",
    nombre: "Lámpara de escritorio",
    precio: 59.90,
    colores: ["Blanca", "Negra"],
    icono: "💡",
    descripcion: "Lámpara moderna para escritorio, ideal para estudio, lectura o trabajo.",
    dimensiones: "40 cm de alto x 18 cm de ancho",
    modelo3D: "models/lampara.glb"
  },
  {
    codigo: "P002",
    nombre: "Maceta decorativa",
    precio: 35.00,
    colores: ["Blanca", "Verde"],
    icono: "🪴",
    descripcion: "Maceta decorativa compacta para sala, dormitorio, oficina o escritorio.",
    dimensiones: "22 cm de alto x 16 cm de diámetro",
    modelo3D: "models/maceta.glb"
  },
  {
    codigo: "P003",
    nombre: "Parlante portátil",
    precio: 89.90,
    colores: ["Negro", "Azul"],
    icono: "🔊",
    descripcion: "Parlante portátil con diseño moderno para espacios interiores.",
    dimensiones: "18 cm de ancho x 10 cm de alto",
    modelo3D: "models/parlante.glb"
  }
];

let PRODUCTOS = [];

async function cargarProductos() {
  if (PRODUCTOS.length > 0) {
    return PRODUCTOS;
  }

  try {
    const respuesta = await fetch(`${API_URL}/productos`);
    if (!respuesta.ok) {
      throw new Error("No se pudo obtener información desde la API");
    }
    PRODUCTOS = await respuesta.json();
  } catch (error) {
    console.warn("Usando productos locales porque la API no está disponible:", error.message);
    PRODUCTOS = PRODUCTOS_LOCALES;
  }

  return PRODUCTOS;
}

async function obtenerProductoPorCodigo(codigo) {
  try {
    const respuesta = await fetch(`${API_URL}/productos/${codigo}`);
    if (!respuesta.ok) {
      throw new Error("Producto no encontrado en la API");
    }
    return await respuesta.json();
  } catch (error) {
    const productos = await cargarProductos();
    return productos.find(item => item.codigo === codigo);
  }
}

function formatoPrecio(precio) {
  return `S/ ${Number(precio).toFixed(2)}`;
}

function crearTarjetaProducto(producto) {
  return `
    <article class="tarjeta-producto">
      <div class="imagen-producto" aria-hidden="true">${producto.icono}</div>
      <div class="info-producto">
        <span class="codigo">${producto.codigo}</span>
        <h3>${producto.nombre}</h3>
        <p class="precio">${formatoPrecio(producto.precio)}</p>
        <p class="colores"><strong>Opciones:</strong> ${producto.colores.join(" y ")}</p>
        <a class="boton boton-principal" href="producto.html?codigo=${producto.codigo}">
          Ver producto
        </a>
      </div>
    </article>
  `;
}
