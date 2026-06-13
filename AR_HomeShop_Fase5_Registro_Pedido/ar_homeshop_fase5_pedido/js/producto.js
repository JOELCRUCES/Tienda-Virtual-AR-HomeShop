document.addEventListener("DOMContentLoaded", async () => {
  const parametros = new URLSearchParams(window.location.search);
  const codigo = parametros.get("codigo");
  const producto = await obtenerProductoPorCodigo(codigo);

  const detalle = document.getElementById("detalleProducto");
  const noEncontrado = document.getElementById("productoNoEncontrado");

  if (!producto) {
    detalle.classList.add("oculto");
    noEncontrado.classList.remove("oculto");
    return;
  }

  document.title = `AR HomeShop | ${producto.nombre}`;

  detalle.innerHTML = `
    <div class="detalle-visual visor-3d">
      <model-viewer
        id="visorProducto"
        src="${producto.modelo3D}"
        alt="Modelo 3D de ${producto.nombre}"
        camera-controls
        auto-rotate
        shadow-intensity="1.4"
        shadow-softness="0.8"
        exposure="1.15"
        environment-image="neutral"
        interaction-prompt="auto"
        ar
        ar-modes="webxr scene-viewer quick-look"
        ar-scale="fixed">
        <button slot="ar-button" class="boton boton-ra">
          Ver en mi espacio
        </button>
        <div class="cargando-modelo" slot="poster">
          Cargando modelo 3D...
        </div>
      </model-viewer>
    </div>

    <div class="detalle-info">
      <span class="codigo">${producto.codigo}</span>
      <h1>${producto.nombre}</h1>
      <p class="precio">${formatoPrecio(producto.precio)}</p>
      <p class="descripcion">${producto.descripcion}</p>
      <p><strong>Dimensiones:</strong> ${producto.dimensiones}</p>

      <h3 style="margin-top: 22px;">Selecciona un color</h3>
      <div class="selector-colores" id="selectorColores">
        ${producto.colores.map((color, indice) => `
          <button class="opcion-color ${indice === 0 ? "seleccionado" : ""}" data-color="${color}">${color}</button>
        `).join("")}
      </div>

      <p id="colorElegido"><strong>Color seleccionado:</strong> ${producto.colores[0]}</p>

      <label class="campo-cantidad">
        <span>Cantidad</span>
        <input id="cantidadProducto" type="number" min="1" max="20" value="1">
      </label>

      <div class="aviso">
        Arrastra para girar el modelo, usa la rueda para acercar y, desde un móvil compatible, pulsa “Ver en mi espacio”.
      </div>

      <div class="acciones-detalle">
        <button class="boton boton-principal" id="agregarCarrito">Agregar al carrito</button>
      </div>

      <p class="mensaje-exito oculto" id="mensajeAgregado">
        Producto agregado correctamente al carrito.
      </p>
    </div>
  `;

  let colorSeleccionado = producto.colores[0];
  const botonesColor = document.querySelectorAll(".opcion-color");
  const colorElegido = document.getElementById("colorElegido");

  botonesColor.forEach(boton => {
    boton.addEventListener("click", () => {
      botonesColor.forEach(item => item.classList.remove("seleccionado"));
      boton.classList.add("seleccionado");
      colorSeleccionado = boton.dataset.color;
      colorElegido.innerHTML = `<strong>Color seleccionado:</strong> ${colorSeleccionado}`;
    });
  });

  document.getElementById("agregarCarrito").addEventListener("click", () => {
    const cantidadInput = document.getElementById("cantidadProducto");
    const cantidad = Number.parseInt(cantidadInput.value, 10);

    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 20) {
      alert("Ingresa una cantidad válida entre 1 y 20.");
      return;
    }

    agregarAlCarrito(producto, colorSeleccionado, cantidad);
    const mensaje = document.getElementById("mensajeAgregado");
    mensaje.classList.remove("oculto");
    setTimeout(() => mensaje.classList.add("oculto"), 2500);
  });
});
