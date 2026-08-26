/* ============================================================
    PLANTSYS — plantas.js
    ABM de plantas (Área 1).
    ============================================================ */

(function iniciarModuloPlantas() {
   const app = document.querySelector("#plantas-app");

   if (!app) return;

   let idEnEdicion = null;

   app.classList.remove("placeholder-box");
   app.innerHTML = `
      <section aria-labelledby="formulario-plantas-titulo">
         <h2 id="formulario-plantas-titulo">Nueva planta</h2>
         <form id="formulario-planta" class="form-grid">
            <div>
               <label for="planta-nombre">Nombre</label>
               <input id="planta-nombre" name="nombre" type="text" required />
            </div>
            <div>
               <label for="planta-especie">Especie</label>
               <input id="planta-especie" name="especie" type="text" required />
            </div>
            <div>
               <label for="planta-categoria">Categoría</label>
               <input id="planta-categoria" name="categoria" type="text" required />
            </div>
            <div>
               <label for="planta-precio">Precio</label>
               <input id="planta-precio" name="precio" type="number" min="0" step="0.01" required />
            </div>
            <div>
               <label for="planta-stock">Stock</label>
               <input id="planta-stock" name="stock" type="number" min="0" step="1" required />
            </div>
            <div>
               <label for="planta-luz">Luz</label>
               <input id="planta-luz" name="luz" type="text" required />
            </div>
            <div>
               <label for="planta-riego">Riego</label>
               <input id="planta-riego" name="riego" type="text" required />
            </div>
            <div>
               <button class="btn btn-primary" type="submit">Guardar planta</button>
               <button id="cancelar-edicion" class="btn" type="button" hidden>Cancelar edición</button>
            </div>
            <p id="mensaje-plantas" aria-live="polite"></p>
         </form>
      </section>
      <section aria-labelledby="tabla-plantas-titulo">
         <h2 id="tabla-plantas-titulo">Catálogo de plantas</h2>
         <div id="tabla-plantas"></div>
      </section>
   `;

   const formulario = document.querySelector("#formulario-planta");
   const tituloFormulario = document.querySelector("#formulario-plantas-titulo");
   const mensaje = document.querySelector("#mensaje-plantas");
   const cancelarEdicion = document.querySelector("#cancelar-edicion");
   const contenedorTabla = document.querySelector("#tabla-plantas");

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
      tituloFormulario.textContent = "Nueva planta";
      cancelarEdicion.hidden = true;
   }

   function renderizarTabla() {
      if (!window.plantas.length) {
         contenedorTabla.innerHTML = "<p>No hay plantas registradas.</p>";
         return;
      }

      const filas = window.plantas.map((planta) => `
         <tr>
            <td>${escaparHtml(planta.nombre)}</td>
            <td>${escaparHtml(planta.especie)}</td>
            <td>${escaparHtml(planta.categoria)}</td>
            <td>${formatoMoneda(planta.precio)}</td>
            <td>${escaparHtml(planta.stock)}</td>
            <td>${escaparHtml(planta.luz)}</td>
            <td>${escaparHtml(planta.riego)}</td>
            <td>
               <button class="btn btn-primary" type="button" data-accion="editar" data-id="${planta.id}">Editar</button>
               <button class="btn btn-danger" type="button" data-accion="eliminar" data-id="${planta.id}">Eliminar</button>
            </td>
         </tr>
      `).join("");

      contenedorTabla.innerHTML = `
         <table class="data-table">
            <thead>
               <tr>
                  <th scope="col">Nombre</th>
                  <th scope="col">Especie</th>
                  <th scope="col">Categoría</th>
                  <th scope="col">Precio</th>
                  <th scope="col">Stock</th>
                  <th scope="col">Luz</th>
                  <th scope="col">Riego</th>
                  <th scope="col">Acciones</th>
               </tr>
            </thead>
            <tbody>${filas}</tbody>
         </table>
      `;
   }

   function cargarEnFormulario(planta) {
      Object.entries(planta).forEach(([campo, valor]) => {
         if (formulario.elements[campo]) formulario.elements[campo].value = valor;
      });
      idEnEdicion = planta.id;
      tituloFormulario.textContent = "Editar planta";
      cancelarEdicion.hidden = false;
      formulario.elements.nombre.focus();
   }

   formulario.addEventListener("submit", (evento) => {
      evento.preventDefault();
      const datos = new FormData(formulario);
      const precio = Number(datos.get("precio"));
      const stock = Number(datos.get("stock"));

      if (!Number.isFinite(precio) || precio < 0 || !Number.isFinite(stock) || stock < 0) {
         mostrarMensaje("El precio y el stock deben ser números mayores o iguales a 0.");
         return;
      }

      const planta = {
         nombre: datos.get("nombre").trim(),
         especie: datos.get("especie").trim(),
         categoria: datos.get("categoria").trim(),
         precio,
         stock,
         luz: datos.get("luz").trim(),
         riego: datos.get("riego").trim()
      };

      if (idEnEdicion === null) {
         window.plantas.push({ id: generarId(window.plantas), ...planta });
         mostrarMensaje("Planta registrada correctamente.");
      } else {
         const indice = window.plantas.findIndex((registro) => registro.id === idEnEdicion);
         if (indice !== -1) window.plantas[indice] = { id: idEnEdicion, ...planta };
         mostrarMensaje("Planta actualizada correctamente.");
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

      const id = Number(boton.dataset.id);
      const planta = window.plantas.find((registro) => registro.id === id);
      if (!planta) return;

      if (boton.dataset.accion === "editar") {
         cargarEnFormulario(planta);
         return;
      }

      if (confirmarEliminacion(planta.nombre)) {
         window.plantas.splice(window.plantas.indexOf(planta), 1);
         renderizarTabla();
         mostrarMensaje("Planta eliminada correctamente.");
      }
   });

   renderizarTabla();
})();
