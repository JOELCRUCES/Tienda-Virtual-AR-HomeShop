document.addEventListener("DOMContentLoaded", async () => {
  await cargarProductos();

  const contenedor = document.getElementById("catalogoProductos");
  const buscador = document.getElementById("buscador");
  const filtroColor = document.getElementById("filtroColor");
  const contador = document.getElementById("contadorProductos");
  const mensajeVacio = document.getElementById("mensajeVacio");

  function renderizar() {
    const texto = buscador.value.trim().toLowerCase();
    const color = filtroColor.value;

    const filtrados = PRODUCTOS.filter(producto => {
      const coincideTexto = producto.nombre.toLowerCase().includes(texto) || producto.codigo.toLowerCase().includes(texto);
      const coincideColor = color === "" || producto.colores.includes(color);
      return coincideTexto && coincideColor;
    });

    contenedor.innerHTML = filtrados.map(crearTarjetaProducto).join("");
    contador.textContent = `${filtrados.length} producto(s) encontrado(s)`;
    mensajeVacio.classList.toggle("oculto", filtrados.length !== 0);
  }

  buscador.addEventListener("input", renderizar);
  filtroColor.addEventListener("change", renderizar);
  renderizar();
});
