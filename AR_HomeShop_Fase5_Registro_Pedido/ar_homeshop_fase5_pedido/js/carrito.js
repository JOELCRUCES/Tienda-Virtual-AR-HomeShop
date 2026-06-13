const CLAVE_CARRITO = "ar_homeshop_carrito";

function obtenerCarrito() {
  try {
    const guardado = localStorage.getItem(CLAVE_CARRITO);
    return guardado ? JSON.parse(guardado) : [];
  } catch (error) {
    console.error("No se pudo leer el carrito:", error);
    return [];
  }
}

function guardarCarrito(carrito) {
  localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
  actualizarContadoresCarrito();
}

function agregarAlCarrito(producto, color, cantidad = 1) {
  const carrito = obtenerCarrito();
  const existente = carrito.find(
    item => item.codigo === producto.codigo && item.color === color
  );

  if (existente) {
    existente.cantidad += cantidad;
  } else {
    carrito.push({
      codigo: producto.codigo,
      nombre: producto.nombre,
      precio: producto.precio,
      color,
      cantidad,
      icono: producto.icono
    });
  }

  guardarCarrito(carrito);
}

function cantidadTotalCarrito() {
  return obtenerCarrito().reduce((total, item) => total + item.cantidad, 0);
}

function actualizarContadoresCarrito() {
  const cantidad = cantidadTotalCarrito();
  document.querySelectorAll("[data-contador-carrito]").forEach(elemento => {
    elemento.textContent = cantidad;
  });
}

document.addEventListener("DOMContentLoaded", actualizarContadoresCarrito);
