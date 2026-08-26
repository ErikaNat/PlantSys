(function iniciarModuloClientes() {
  const app = document.querySelector("#clientes-app");

  if (!app) return;

  let idEnEdicion = null;

  app.classList.remove("placeholder-box");
  app.innerHTML = `
    <section aria-labelledby="formulario-clientes-titulo">
      <h2 id="formulario-clientes-titulo">Nuevo cliente</h2>
      <form id="formulario-cliente" class="form-grid">
        <div>
          <label for="cliente-nombre">Nombre</label>
          <input id="cliente-nombre" name="nombre" type="text" required />
        </div>
        <div>
          <label for="cliente-telefono">Teléfono</label>
          <input id="cliente-telefono" name="telefono" type="tel" required />
        </div>
        <div>
          <label for="cliente-email">Email</label>
          <input id="cliente-email" name="email" type="email" required />
        </div>
        <div>
          <label for="cliente-direccion">Dirección</label>
          <input id="cliente-direccion" name="direccion" type="text" required />
        </div>
        <div>
          <button class="btn btn-primary" type="submit">Guardar cliente</button>
          <button id="cancelar-edicion-cliente" class="btn" type="button" hidden>Cancelar edición</button>
        </div>
        <p id="mensaje-clientes" aria-live="polite"></p>
      </form>
    </section>
    <section aria-labelledby="tabla-clientes-titulo">
      <h2 id="tabla-clientes-titulo">Clientes registrados</h2>
      <div id="tabla-clientes"></div>
    </section>
  `;

  const formulario = document.querySelector("#formulario-cliente");
  const tituloFormulario = document.querySelector("#formulario-clientes-titulo");
  const cancelarEdicion = document.querySelector("#cancelar-edicion-cliente");
  const mensaje = document.querySelector("#mensaje-clientes");
  const contenedorTabla = document.querySelector("#tabla-clientes");

  function escaparHtml(valor) {
    return String(valor ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function mostrarMensaje(texto) {
    mensaje.textContent = texto;
  }

  function limpiarFormulario() {
    formulario.reset();
    idEnEdicion = null;
    tituloFormulario.textContent = "Nuevo cliente";
    cancelarEdicion.hidden = true;
  }

  function renderizarTabla() {
    if (!window.clientes.length) {
      contenedorTabla.innerHTML = "<p>No hay clientes registrados.</p>";
      return;
    }

    const filas = window.clientes.map((cliente) => `
      <tr>
        <td>${escaparHtml(cliente.nombre)}</td>
        <td>${escaparHtml(cliente.telefono)}</td>
        <td>${escaparHtml(cliente.email)}</td>
        <td>${escaparHtml(cliente.direccion)}</td>
        <td>
          <button class="btn btn-primary" type="button" data-accion="editar" data-id="${cliente.id}">Editar</button>
          <button class="btn btn-danger" type="button" data-accion="eliminar" data-id="${cliente.id}">Eliminar</button>
        </td>
      </tr>`).join("");

    contenedorTabla.innerHTML = `
      <table class="data-table">
        <thead><tr>
          <th scope="col">Nombre</th><th scope="col">Teléfono</th><th scope="col">Email</th>
          <th scope="col">Dirección</th><th scope="col">Acciones</th>
        </tr></thead>
        <tbody>${filas}</tbody>
      </table>`;
  }

  function cargarEnFormulario(cliente) {
    formulario.elements.nombre.value = cliente.nombre;
    formulario.elements.telefono.value = cliente.telefono;
    formulario.elements.email.value = cliente.email;
    formulario.elements.direccion.value = cliente.direccion;
    idEnEdicion = cliente.id;
    tituloFormulario.textContent = "Editar cliente";
    cancelarEdicion.hidden = false;
    formulario.elements.nombre.focus();
  }

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const datos = new FormData(formulario);
    const email = datos.get("email").trim();
    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!emailValido) {
      mostrarMensaje("Ingresa un email válido.");
      formulario.elements.email.focus();
      return;
    }

    const cliente = {
      nombre: datos.get("nombre").trim(),
      telefono: datos.get("telefono").trim(),
      email,
      direccion: datos.get("direccion").trim()
    };

    if (idEnEdicion === null) {
      window.clientes.push({ id: generarId(window.clientes), ...cliente });
      mostrarMensaje("Cliente registrado correctamente.");
    } else {
      const clienteExistente = window.clientes.find((registro) => registro.id === idEnEdicion);
      if (clienteExistente) Object.assign(clienteExistente, cliente);
      mostrarMensaje("Cliente actualizado correctamente.");
    }

    limpiarFormulario();
    renderizarTabla();
  });

  cancelarEdicion.addEventListener("click", () => {
    limpiarFormulario();
    mostrarMensaje("");
  });

  contenedorTabla.addEventListener("click", (evento) => {
    const boton = evento.target.closest("button[data-accion]");
    if (!boton) return;

    const cliente = window.clientes.find((registro) => registro.id === Number(boton.dataset.id));
    if (!cliente) return;

    if (boton.dataset.accion === "editar") {
      cargarEnFormulario(cliente);
      return;
    }

    const ventasAsociadas = window.ventas.filter((venta) => venta.clienteId === cliente.id);
    if (ventasAsociadas.length) {
      window.alert("Advertencia: este cliente tiene ventas asociadas y se eliminará el historial relacionado.");
    }
    if (confirmarEliminacion(cliente.nombre)) {
      if (cliente.id === idEnEdicion) limpiarFormulario();
      window.clientes.splice(window.clientes.indexOf(cliente), 1);
      renderizarTabla();
      mostrarMensaje("Cliente eliminado correctamente.");
    }
  });

  renderizarTabla();
})();
