document.addEventListener("DOMContentLoaded", () => {
  const lista = document.getElementById("listaCarrito");
  const vacio = document.getElementById("carritoVacio");
  const resumenCantidad = document.getElementById("resumenCantidad");
  const resumenSubtotal = document.getElementById("resumenSubtotal");
  const resumenTotal = document.getElementById("resumenTotal");
  const btnVaciar = document.getElementById("vaciarCarrito");
  const btnFinalizar = document.getElementById("finalizarCompra");

  const seccionFormulario = document.getElementById("seccionFormularioPedido");
  const formularioPedido = document.getElementById("formularioPedido");
  const btnCancelar = document.getElementById("cancelarPedido");
  const btnRegistrar = document.getElementById("registrarPedido");
  const mensajeApi = document.getElementById("mensajeApi");
  const confirmacionPedido = document.getElementById("confirmacionPedido");
  const detalleConfirmacion = document.getElementById("detalleConfirmacion");

  function renderizarCarrito() {
    const carrito = obtenerCarrito();

    if (carrito.length === 0) {
      lista.innerHTML = "";
      vacio.classList.remove("oculto");
      btnVaciar.disabled = true;
      btnFinalizar.disabled = true;
      btnVaciar.classList.add("boton-deshabilitado");
      btnFinalizar.classList.add("boton-deshabilitado");
      seccionFormulario.classList.add("oculto");
    } else {
      vacio.classList.add("oculto");
      btnVaciar.disabled = false;
      btnFinalizar.disabled = false;
      btnVaciar.classList.remove("boton-deshabilitado");
      btnFinalizar.classList.remove("boton-deshabilitado");

      lista.innerHTML = carrito.map((item, indice) => `
        <article class="item-carrito">
          <div class="item-icono" aria-hidden="true">${item.icono}</div>
          <div class="item-datos">
            <span class="codigo">${item.codigo}</span>
            <h3>${item.nombre}</h3>
            <p>Color: <strong>${item.color}</strong></p>
            <p class="precio">${formatoPrecio(item.precio)}</p>
          </div>
          <div class="controles-cantidad">
            <button data-accion="restar" data-indice="${indice}" aria-label="Restar cantidad">−</button>
            <span>${item.cantidad}</span>
            <button data-accion="sumar" data-indice="${indice}" aria-label="Sumar cantidad">+</button>
          </div>
          <div class="item-subtotal">
            <strong>${formatoPrecio(item.precio * item.cantidad)}</strong>
            <button class="eliminar-item" data-accion="eliminar" data-indice="${indice}">
              Eliminar
            </button>
          </div>
        </article>
      `).join("");
    }

    const cantidad = carrito.reduce((suma, item) => suma + item.cantidad, 0);
    const subtotal = carrito.reduce((suma, item) => suma + item.precio * item.cantidad, 0);

    resumenCantidad.textContent = cantidad;
    resumenSubtotal.textContent = formatoPrecio(subtotal);
    resumenTotal.textContent = formatoPrecio(subtotal);
    actualizarContadoresCarrito();
  }

  function mostrarMensajeApi(texto, tipo = "info") {
    mensajeApi.className = `mensaje-api mensaje-api-${tipo}`;
    mensajeApi.textContent = texto;
  }

  function ocultarMensajeApi() {
    mensajeApi.className = "mensaje-api oculto";
    mensajeApi.textContent = "";
  }

  lista.addEventListener("click", evento => {
    const boton = evento.target.closest("[data-accion]");
    if (!boton) return;

    const indice = Number.parseInt(boton.dataset.indice, 10);
    const accion = boton.dataset.accion;
    const carrito = obtenerCarrito();
    const item = carrito[indice];

    if (!item) return;

    if (accion === "sumar" && item.cantidad < 20) {
      item.cantidad += 1;
    }

    if (accion === "restar") {
      item.cantidad -= 1;
      if (item.cantidad <= 0) carrito.splice(indice, 1);
    }

    if (accion === "eliminar") {
      carrito.splice(indice, 1);
    }

    guardarCarrito(carrito);
    renderizarCarrito();
  });

  btnVaciar.addEventListener("click", () => {
    if (confirm("¿Deseas eliminar todos los productos del carrito?")) {
      guardarCarrito([]);
      confirmacionPedido.classList.add("oculto");
      renderizarCarrito();
    }
  });

  btnFinalizar.addEventListener("click", () => {
    const carrito = obtenerCarrito();

    if (carrito.length === 0) {
      alert("Tu carrito está vacío.");
      return;
    }

    confirmacionPedido.classList.add("oculto");
    seccionFormulario.classList.remove("oculto");
    ocultarMensajeApi();
    seccionFormulario.scrollIntoView({ behavior: "smooth" });
  });

  btnCancelar.addEventListener("click", () => {
    seccionFormulario.classList.add("oculto");
    ocultarMensajeApi();
  });

  formularioPedido.addEventListener("submit", async evento => {
    evento.preventDefault();

    const carrito = obtenerCarrito();

    if (carrito.length === 0) {
      mostrarMensajeApi("No hay productos en el carrito.", "error");
      renderizarCarrito();
      return;
    }

    const cliente = document.getElementById("cliente").value.trim();
    const correo = document.getElementById("correo").value.trim();
    const telefono = document.getElementById("telefono").value.trim();
    const direccion = document.getElementById("direccion").value.trim();

    if (!cliente || !correo) {
      mostrarMensajeApi("Completa el nombre y el correo electrónico.", "error");
      return;
    }

    const pedido = {
      cliente,
      correo,
      telefono,
      direccion,
      items: carrito.map(item => ({
        codigo: item.codigo,
        color: item.color,
        cantidad: item.cantidad
      }))
    };

    try {
      btnRegistrar.disabled = true;
      btnRegistrar.textContent = "Registrando...";
      mostrarMensajeApi("Enviando pedido al backend...", "info");

      const respuesta = await fetch(`${API_URL}/pedidos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(pedido)
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(resultado.error || "No se pudo registrar el pedido.");
      }

      guardarCarrito([]);
      formularioPedido.reset();
      seccionFormulario.classList.add("oculto");
      renderizarCarrito();

      detalleConfirmacion.innerHTML = `
        Pedido N.° <strong>${resultado.pedido_id}</strong> registrado correctamente.
        Total: <strong>${formatoPrecio(resultado.total)}</strong>.
        Estado: <strong>${resultado.estado}</strong>.
      `;

      confirmacionPedido.classList.remove("oculto");
      confirmacionPedido.scrollIntoView({ behavior: "smooth" });

    } catch (error) {
      mostrarMensajeApi(
        `Error: ${error.message}. Verifica que el backend esté activo en http://127.0.0.1:5000`,
        "error"
      );
    } finally {
      btnRegistrar.disabled = false;
      btnRegistrar.textContent = "Registrar pedido";
    }
  });

  renderizarCarrito();
});
