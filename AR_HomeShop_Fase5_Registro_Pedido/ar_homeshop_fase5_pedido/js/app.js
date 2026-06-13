document.addEventListener("DOMContentLoaded", async () => {
  const menuBtn = document.getElementById("menuBtn");
  const navegacion = document.getElementById("navegacion");

  if (menuBtn && navegacion) {
    menuBtn.addEventListener("click", () => {
      navegacion.classList.toggle("mostrar");
    });
  }

  const destacados = document.getElementById("productosDestacados");
  if (destacados) {
    await cargarProductos();
    destacados.innerHTML = PRODUCTOS.map(crearTarjetaProducto).join("");
  }
});
