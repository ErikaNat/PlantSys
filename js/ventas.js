(function iniciarModuloVentas() {
  const app = document.querySelector("#ventas-app");

  if (!app) return;

  let idEnEdicion = null;

  app.classList.remove("placeholder-box");
  app.innerHTML = `
    <section aria-labelledby="formulario-ventas-titulo">
      <h2 id="formulario-ventas-titulo">Nueva venta</h2>
      <form id="formulario-venta" class="form-grid">
        <div>
          <label for="venta-planta">Planta</label>
          <select id="venta-planta" name="plantaId" required></select>
        </div>
        <div>
          <label for="venta-cliente">Cliente</label>
          <select id="venta-cliente" name="clienteId" required></select>
        </div>
        <div>
          <label for="venta-fecha">Fecha</label>
          <input id="venta-fecha" name="fecha" type="date" required />
        </div>
        <div>
          <label for="venta-cantidad">Cantidad</label>
          <input id="venta-cantidad" name="cantidad" type="number" min="1" step="1" required />
        </div>
        <div>
          <label for="venta-forma-pago">Forma de pago</label>
          <select id="venta-forma-pago" name="formaPago" required>
            <option value="">Selecciona una forma de pago</option>
            <option value="Efectivo">Efectivo</option>
            <option value="Tarjeta">Tarjeta</option>
            <option value="Transferencia">Transferencia</option>
          </select>
        </div>
        <p>Total: <strong id="venta-total">${formatoMoneda(0)}</strong></p>
        <div>
          <button class="btn btn-primary" type="submit">Guardar venta</button>
          <button id="cancelar-edicion-venta" class="btn" type="button" hidden>Cancelar edición</button>
        </div>
        <p id="mensaje-ventas" aria-live="polite"></p>
      </form>
    </section>
    <section aria-labelledby="tabla-ventas-titulo">
      <h2 id="tabla-ventas-titulo">Ventas registradas</h2>
      <div id="tabla-ventas"></div>
    </section>
  `;

  const formulario = document.querySelector("#formulario-venta");
  const plantaSelect = formulario.elements.plantaId;
  const clienteSelect = formulario.elements.clienteId;
  const fechaInput = formulario.elements.fecha;
  const cantidadInput = formulario.elements.cantidad;
  const total = document.querySelector("#venta-total");
  const tituloFormulario = document.querySelector("#formulario-ventas-titulo");
  const cancelarEdicion = document.querySelector("#cancelar-edicion-venta");
  const mensaje = document.querySelector("#mensaje-ventas");
  const contenedorTabla = document.querySelector("#tabla-ventas");

  function escaparHtml(valor) {
    return String(valor ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function fechaActual() {
    const hoy = new Date();
    const mes = String(hoy.getMonth() + 1).padStart(2, "0");
    const dia = String(hoy.getDate()).padStart(2, "0");
    return `${hoy.getFullYear()}-${mes}-${dia}`;
  }

  function mostrarMensaje(texto) {
    mensaje.textContent = texto;
  }

  function renderizarOpciones() {
    plantaSelect.innerHTML = `<option value="">Selecciona una planta</option>${window.plantas.map((planta) =>
      `<option value="${planta.id}">${escaparHtml(planta.nombre)} - ${formatoMoneda(planta.precio)}</option>`
    ).join("")}`;
    clienteSelect.innerHTML = `<option value="">Selecciona un cliente</option>${window.clientes.map((cliente) =>
      `<option value="${cliente.id}">${escaparHtml(cliente.nombre)}</option>`
    ).join("")}`;
  }

  function actualizarTotal() {
    const planta = window.plantas.find((registro) => registro.id === Number(plantaSelect.value));
    const cantidad = Number(cantidadInput.value);
    total.textContent = formatoMoneda(planta && Number.isFinite(cantidad) ? planta.precio * cantidad : 0);
  }

  function limpiarFormulario() {
    formulario.reset();
    fechaInput.value = fechaActual();
    idEnEdicion = null;
    tituloFormulario.textContent = "Nueva venta";
    cancelarEdicion.hidden = true;
    actualizarTotal();
  }

  function renderizarTabla() {
    if (!window.ventas.length) {
      contenedorTabla.innerHTML = "<p>No hay ventas registradas.</p>";
      return;
    }

    const filas = window.ventas.map((venta) => {
      const planta = window.plantas.find((registro) => registro.id === venta.plantaId);
      const cliente = window.clientes.find((registro) => registro.id === venta.clienteId);
      return `
        <tr>
          <td>${formatoFecha(venta.fecha)}</td>
          <td>${escaparHtml(cliente?.nombre || "Cliente no disponible")}</td>
          <td>${escaparHtml(planta?.nombre || "Planta no disponible")}</td>
          <td>${escaparHtml(venta.cantidad)}</td>
          <td>${formatoMoneda(venta.precioUnitario)}</td>
          <td>${formatoMoneda(venta.total)}</td>
          <td>${escaparHtml(venta.formaPago)}</td>
          <td>
            <button class="btn btn-primary" type="button" data-accion="editar" data-id="${venta.id}">Editar</button>
            <button class="btn btn-danger" type="button" data-accion="eliminar" data-id="${venta.id}">Eliminar</button>
          </td>
        </tr>`;
    }).join("");

    contenedorTabla.innerHTML = `
      <table class="data-table">
        <thead><tr>
          <th scope="col">Fecha</th><th scope="col">Cliente</th><th scope="col">Planta</th>
          <th scope="col">Cantidad</th><th scope="col">Precio unitario</th><th scope="col">Total</th>
          <th scope="col">Forma de pago</th><th scope="col">Acciones</th>
        </tr></thead>
        <tbody>${filas}</tbody>
      </table>`;
  }

  function cargarEnFormulario(venta) {
    plantaSelect.value = venta.plantaId;
    clienteSelect.value = venta.clienteId;
    fechaInput.value = venta.fecha;
    cantidadInput.value = venta.cantidad;
    formulario.elements.formaPago.value = venta.formaPago;
    idEnEdicion = venta.id;
    tituloFormulario.textContent = "Editar venta";
    cancelarEdicion.hidden = false;
    actualizarTotal();
    plantaSelect.focus();
  }

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const datos = new FormData(formulario);
    const plantaId = Number(datos.get("plantaId"));
    const clienteId = Number(datos.get("clienteId"));
    const cantidad = Number(datos.get("cantidad"));
    const fecha = datos.get("fecha");
    const planta = window.plantas.find((registro) => registro.id === plantaId);
    const ventaAnterior = idEnEdicion === null ? null : window.ventas.find((registro) => registro.id === idEnEdicion);
    const stockDisponible = planta && ventaAnterior?.plantaId === plantaId
      ? planta.stock + ventaAnterior.cantidad
      : planta?.stock;

    if (!planta || !window.clientes.some((cliente) => cliente.id === clienteId)) {
      mostrarMensaje("Selecciona una planta y un cliente válidos.");
      return;
    }
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > stockDisponible) {
      mostrarMensaje("La cantidad debe ser un entero positivo y no superar el stock disponible.");
      return;
    }
    if (!fecha || fecha > fechaActual()) {
      mostrarMensaje("La fecha no puede ser futura.");
      return;
    }

    if (ventaAnterior) {
      const plantaAnterior = window.plantas.find((registro) => registro.id === ventaAnterior.plantaId);
      if (plantaAnterior) plantaAnterior.stock += ventaAnterior.cantidad;
      Object.assign(ventaAnterior, {
        clienteId, fecha, plantaId, cantidad,
        precioUnitario: planta.precio, total: planta.precio * cantidad,
        formaPago: datos.get("formaPago")
      });
      planta.stock -= cantidad;
      mostrarMensaje("Venta actualizada correctamente.");
    } else {
      planta.stock -= cantidad;
      window.ventas.push({
        id: generarId(window.ventas), clienteId, fecha, plantaId, cantidad,
        precioUnitario: planta.precio, total: planta.precio * cantidad,
        formaPago: datos.get("formaPago")
      });
      mostrarMensaje("Venta registrada correctamente.");
    }

    limpiarFormulario();
    renderizarOpciones();
    renderizarTabla();
  });

  cancelarEdicion.addEventListener("click", () => {
    limpiarFormulario();
    mostrarMensaje("");
  });

  plantaSelect.addEventListener("change", actualizarTotal);
  cantidadInput.addEventListener("input", actualizarTotal);

  contenedorTabla.addEventListener("click", (evento) => {
    const boton = evento.target.closest("button[data-accion]");
    if (!boton) return;
    const venta = window.ventas.find((registro) => registro.id === Number(boton.dataset.id));
    if (!venta) return;

    if (boton.dataset.accion === "editar") {
      cargarEnFormulario(venta);
      return;
    }
    if (confirmarEliminacion("la venta")) {
      const planta = window.plantas.find((registro) => registro.id === venta.plantaId);
      if (planta) planta.stock += venta.cantidad;
      const ventaEnEdicion = venta.id === idEnEdicion;
      window.ventas.splice(window.ventas.indexOf(venta), 1);
      if (ventaEnEdicion) limpiarFormulario();
      renderizarOpciones();
      renderizarTabla();
      mostrarMensaje("Venta eliminada correctamente.");
    }
  });

  renderizarOpciones();
  limpiarFormulario();
  renderizarTabla();
})();
