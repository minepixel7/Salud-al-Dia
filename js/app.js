const ESTABLECIMIENTOS = [
  {
    id: "centro-miraflores",
    nombre: "Clínica Salud Integral Miraflores",
    tipo: "Clínica",
    distrito: "Miraflores",
    direccion: "Av. José Pardo 640",
    horario: "Lun a Sáb · 07:00 - 21:00",
    esperaPromedio: "12 min",
    disponibilidad: "Alta",
    telefono: "(01) 410-8820",
    seguros: ["SIS Complementario", "Pacífico", "Rímac", "Particular"],
    especialidades: ["Medicina General", "Cardiología", "Pediatría", "Laboratorio"],
    preparacion: "Llegar 10 minutos antes con documento de identidad."
  },
  {
    id: "hospital-san-juan",
    nombre: "Hospital Regional San Juan",
    tipo: "Hospital",
    distrito: "San Juan de Lurigancho",
    direccion: "Av. Próceres de la Independencia 1820",
    horario: "24 horas · Consultas 07:30 - 19:00",
    esperaPromedio: "25 min",
    disponibilidad: "Media",
    telefono: "(01) 388-4510",
    seguros: ["SIS", "EsSalud Referido", "Particular"],
    especialidades: ["Medicina Interna", "Traumatología", "Ginecología", "Diagnóstico por Imágenes"],
    preparacion: "Traer orden médica si requiere exámenes auxiliares."
  },
  {
    id: "centro-san-borja",
    nombre: "Centro Médico Preventivo San Borja",
    tipo: "Centro Médico",
    distrito: "San Borja",
    direccion: "Av. Aviación 2745",
    horario: "Lun a Vie · 08:00 - 20:00",
    esperaPromedio: "8 min",
    disponibilidad: "Alta",
    telefono: "(01) 225-9040",
    seguros: ["Rímac", "Mapfre", "Sanitas", "Particular"],
    especialidades: ["Medicina General", "Dermatología", "Oftalmología", "Nutrición"],
    preparacion: "Para laboratorio clínico acudir en ayunas de 8 horas."
  },
  {
    id: "clinica-norte",
    nombre: "Clínica Universitaria Norte",
    tipo: "Clínica",
    distrito: "Los Olivos",
    direccion: "Av. Carlos Izaguirre 915",
    horario: "Lun a Dom · 07:30 - 20:30",
    esperaPromedio: "15 min",
    disponibilidad: "Media",
    telefono: "(01) 521-7740",
    seguros: ["Pacífico", "Mapfre", "Particular"],
    especialidades: ["Medicina General", "Pediatría", "Cardiología", "Odontología"],
    preparacion: "Confirmar cobertura 15 minutos antes en admisión."
  }
];

const HORARIOS_BASE = [
  { hora: "08:30", cupos: 3 },
  { hora: "09:30", cupos: 1 },
  { hora: "10:30", cupos: 0 },
  { hora: "11:30", cupos: 2 },
  { hora: "15:00", cupos: 4 },
  { hora: "16:30", cupos: 0 },
  { hora: "17:30", cupos: 2 }
];

const state = {
  vistaActiva: "establecimientos",
  centroSeleccionadoId: ESTABLECIMIENTOS[0].id,
  horarioSeleccionado: null,
  reservas: [
    {
      id: "RES-1042",
      centroId: "centro-miraflores",
      centroNombre: "Clínica Salud Integral Miraflores",
      especialidad: "Medicina General",
      fecha: "",
      hora: "09:30",
      paciente: "Camila Mendoza",
      dni: "46782310"
    }
  ]
};

function obtenerFechaHoyISO() {
  const hoy = new Date();
  const offset = hoy.getTimezoneOffset();
  const local = new Date(hoy.getTime() - offset * 60000);
  return local.toISOString().split("T")[0];
}

document.addEventListener("DOMContentLoaded", () => {
  const hoyISO = obtenerFechaHoyISO();
  state.reservas[0].fecha = hoyISO;

  inicializarNavegacion();
  inicializarVistaEstablecimientos();
  inicializarVistaReservas(hoyISO);
  inicializarChatbot();
});

/* Navegación superior */
function inicializarNavegacion() {
  const tabs = document.querySelectorAll(".nav-tab");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      if (tab.dataset.action === "abrir-bot") {
        abrirChatbot(true);
        return;
      }
      cambiarVista(tab.dataset.view);
    });
  });
}

function cambiarVista(nombreVista) {
  state.vistaActiva = nombreVista;

  document.querySelectorAll(".nav-tab[data-view]").forEach((btn) => {
    const activo = btn.dataset.view === nombreVista;
    btn.classList.toggle("is-active", activo);
    btn.setAttribute("aria-pressed", String(activo));
  });

  const secEstablecimientos = document.getElementById("view-establecimientos");
  const secReservas = document.getElementById("view-reservas");

  secEstablecimientos.hidden = nombreVista !== "establecimientos";
  secReservas.hidden = nombreVista !== "reservas";
}

/* PERFIL 1: Establecimientos médicos y detalles */
function inicializarVistaEstablecimientos() {
  const inputBusqueda = document.getElementById("busqueda-centro");
  const selectTipo = document.getElementById("filtro-tipo");
  const selectDisp = document.getElementById("filtro-disponibilidad");
  const btnLimpiar = document.getElementById("btn-limpiar-filtros");

  const actualizar = () => renderizarEstablecimientos();

  inputBusqueda.addEventListener("input", actualizar);
  selectTipo.addEventListener("change", actualizar);
  selectDisp.addEventListener("change", actualizar);

  btnLimpiar.addEventListener("click", () => {
    inputBusqueda.value = "";
    selectTipo.value = "todos";
    selectDisp.value = "todos";
    renderizarEstablecimientos();
  });

  renderizarEstablecimientos();
}

function obtenerEstablecimientosFiltrados() {
  const texto = document.getElementById("busqueda-centro").value.trim().toLowerCase();
  const tipo = document.getElementById("filtro-tipo").value;
  const disp = document.getElementById("filtro-disponibilidad").value;

  return ESTABLECIMIENTOS.filter((centro) => {
    const coincideTexto =
      !texto ||
      centro.nombre.toLowerCase().includes(texto) ||
      centro.distrito.toLowerCase().includes(texto) ||
      centro.especialidades.some((esp) => esp.toLowerCase().includes(texto));

    const coincideTipo = tipo === "todos" || centro.tipo === tipo;
    const coincideDisp = disp === "todos" || centro.disponibilidad === disp;

    return coincideTexto && coincideTipo && coincideDisp;
  });
}

function renderizarEstablecimientos() {
  const lista = document.getElementById("lista-establecimientos");
  const estado = document.getElementById("estado-filtro-centros");
  const filtrados = obtenerEstablecimientosFiltrados();

  estado.textContent = `Mostrando ${filtrados.length} de ${ESTABLECIMIENTOS.length} establecimientos`;
  lista.innerHTML = "";

  if (filtrados.length === 0) {
    lista.innerHTML = `
      <div class="card-surface">
        <p><strong>No se encontraron establecimientos con esos filtros.</strong></p>
        <p class="muted-note">Prueba limpiando los filtros o buscando otra especialidad.</p>
      </div>
    `;
    renderizarDetalleCentro(null);
    return;
  }

  if (!filtrados.some((c) => c.id === state.centroSeleccionadoId)) {
    state.centroSeleccionadoId = filtrados[0].id;
  }

  filtrados.forEach((centro) => {
    const seleccionado = centro.id === state.centroSeleccionadoId;
    const card = document.createElement("article");
    card.className = `center-card${seleccionado ? " is-selected" : ""}`;
    card.setAttribute("role", "listitem");
    card.tabIndex = 0;

    card.innerHTML = `
      <div class="center-card-top">
        <h3>${centro.nombre}</h3>
        <span class="badge-availability">Disponibilidad ${centro.disponibilidad}</span>
      </div>
      <p class="center-meta">${centro.tipo} · ${centro.distrito} · Espera aprox.: ${centro.esperaPromedio}</p>
      <div class="tag-list">
        ${centro.especialidades.map((esp) => `<span class="tag">${esp}</span>`).join("")}
      </div>
    `;

    const seleccionar = () => {
      state.centroSeleccionadoId = centro.id;
      renderizarEstablecimientos();
    };

    card.addEventListener("click", seleccionar);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        seleccionar();
      }
    });

    lista.appendChild(card);
  });

  const centroActivo = filtrados.find((c) => c.id === state.centroSeleccionadoId);
  renderizarDetalleCentro(centroActivo);
}

function renderizarDetalleCentro(centro) {
  const panel = document.getElementById("panel-detalle-centro");
  if (!centro) {
    panel.innerHTML = `<p class="muted-note">Selecciona un establecimiento para visualizar sus detalles completos.</p>`;
    return;
  }

  panel.innerHTML = `
    <div class="detail-header">
      <span class="detail-type">${centro.tipo} · ${centro.distrito}</span>
      <h3>${centro.nombre}</h3>
      <p class="muted-note">${centro.direccion} · Tel. ${centro.telefono}</p>
    </div>

    <div class="detail-grid">
      <div class="detail-box">
        <strong>Horario de atención</strong>
        <span>${centro.horario}</span>
      </div>
      <div class="detail-box">
        <strong>Tiempo estimado de espera</strong>
        <span>${centro.esperaPromedio}</span>
      </div>
      <div class="detail-box">
        <strong>Seguros aceptados</strong>
        <span>${centro.seguros.join(", ")}</span>
      </div>
      <div class="detail-box">
        <strong>Preparación recomendada</strong>
        <span>${centro.preparacion}</span>
      </div>
    </div>

    <div>
      <strong>Especialidades disponibles:</strong>
      <div class="tag-list" style="margin-top: 0.45rem;">
        ${centro.especialidades.map((esp) => `<span class="tag">${esp}</span>`).join("")}
      </div>
    </div>

    <div class="detail-actions">
      <button type="button" class="btn btn-primary" id="btn-planificar-aqui">
        Planificar reserva en este centro
      </button>
      <button type="button" class="btn btn-secondary" id="btn-pedir-guia-centro">
        Pedir guía al asistente
      </button>
    </div>
  `;

  document.getElementById("btn-planificar-aqui").addEventListener("click", () => {
    const selectCentro = document.getElementById("reserva-centro");
    selectCentro.value = centro.id;
    actualizarEspecialidadesReserva();
    renderizarHorarios();
    cambiarVista("reservas");
  });

  document.getElementById("btn-pedir-guia-centro").addEventListener("click", () => {
    abrirChatbot(true);
    responderChatbot(`Quiero reservar en ${centro.nombre}`);
  });
}

/* PERFIL 2: Reservas y disponibilidad */
function inicializarVistaReservas(hoyISO) {
  const selectCentro = document.getElementById("reserva-centro");
  const selectEspecialidad = document.getElementById("reserva-especialidad");
  const inputFecha = document.getElementById("reserva-fecha");
  const formReserva = document.getElementById("form-reserva");
  const btnSync = document.getElementById("btn-reintentar-sync");

  ESTABLECIMIENTOS.forEach((centro) => {
    const option = document.createElement("option");
    option.value = centro.id;
    option.textContent = `${centro.nombre} (${centro.distrito})`;
    selectCentro.appendChild(option);
  });

  inputFecha.min = hoyISO;
  inputFecha.value = hoyISO;

  selectCentro.addEventListener("change", () => {
    state.horarioSeleccionado = null;
    actualizarEspecialidadesReserva();
    renderizarHorarios();
  });

  selectEspecialidad.addEventListener("change", () => {
    state.horarioSeleccionado = null;
    renderizarHorarios();
  });

  inputFecha.addEventListener("change", () => {
    state.horarioSeleccionado = null;
    renderizarHorarios();
  });

  btnSync.addEventListener("click", () => {
    const estado = document.getElementById("estado-sistema-reservas");
    estado.textContent = "Verificando cupos en el sistema...";
    setTimeout(() => {
      renderizarHorarios();
      estado.textContent = `Sistema sincronizado · ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
    }, 250);
  });

  formReserva.addEventListener("submit", manejarEnvioReserva);

  actualizarEspecialidadesReserva();
  renderizarHorarios();
  renderizarListaReservas();
}

function actualizarEspecialidadesReserva() {
  const centroId = document.getElementById("reserva-centro").value;
  const selectEspecialidad = document.getElementById("reserva-especialidad");
  const centro = ESTABLECIMIENTOS.find((c) => c.id === centroId) || ESTABLECIMIENTOS[0];

  selectEspecialidad.innerHTML = "";
  centro.especialidades.forEach((esp) => {
    const opt = document.createElement("option");
    opt.value = esp;
    opt.textContent = esp;
    selectEspecialidad.appendChild(opt);
  });
}

function obtenerCuposAjustados(centroId, especialidad, fecha, hora, cuposBase) {
  const ocupadosPorUsuario = state.reservas.filter(
    (r) => r.centroId === centroId && r.especialidad === especialidad && r.fecha === fecha && r.hora === hora
  ).length;
  return Math.max(0, cuposBase - ocupadosPorUsuario);
}

function renderizarHorarios() {
  const grid = document.getElementById("grid-horarios");
  const centroId = document.getElementById("reserva-centro").value;
  const especialidad = document.getElementById("reserva-especialidad").value;
  const fecha = document.getElementById("reserva-fecha").value;

  grid.innerHTML = "";

  HORARIOS_BASE.forEach((slot) => {
    const cuposReales = obtenerCuposAjustados(centroId, especialidad, fecha, slot.hora, slot.cupos);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `slot-btn${state.horarioSeleccionado === slot.hora ? " is-selected" : ""}`;
    btn.disabled = cuposReales === 0;
    btn.setAttribute("aria-pressed", String(state.horarioSeleccionado === slot.hora));

    btn.innerHTML = `
      <span>${slot.hora}</span>
      <small>${cuposReales > 0 ? `${cuposReales} cupo(s)` : "Sin cupo"}</small>
    `;

    btn.addEventListener("click", () => {
      state.horarioSeleccionado = slot.hora;
      ocultarMensajeReserva();
      renderizarHorarios();
      actualizarResumenSeleccion();
    });

    grid.appendChild(btn);
  });

  actualizarResumenSeleccion();
}

function actualizarResumenSeleccion() {
  const resumen = document.getElementById("resumen-seleccion");
  const centroId = document.getElementById("reserva-centro").value;
  const especialidad = document.getElementById("reserva-especialidad").value;
  const fecha = document.getElementById("reserva-fecha").value;
  const centro = ESTABLECIMIENTOS.find((c) => c.id === centroId);

  if (!state.horarioSeleccionado) {
    resumen.textContent = "Selecciona un horario disponible para habilitar la reserva.";
    return;
  }

  resumen.innerHTML = `<strong>Selección actual:</strong> ${centro.nombre} · ${especialidad} · ${fecha} a las <strong>${state.horarioSeleccionado}</strong>.`;
}

function mostrarMensajeReserva(texto, tipo) {
  const box = document.getElementById("mensaje-reserva");
  box.textContent = texto;
  box.className = `feedback-box ${tipo === "error" ? "is-error" : "is-success"}`;
  box.hidden = false;
}

function ocultarMensajeReserva() {
  const box = document.getElementById("mensaje-reserva");
  box.hidden = true;
}

function manejarEnvioReserva(event) {
  event.preventDefault();

  const centroId = document.getElementById("reserva-centro").value;
  const especialidad = document.getElementById("reserva-especialidad").value;
  const fecha = document.getElementById("reserva-fecha").value;
  const paciente = document.getElementById("paciente-nombre").value.trim();
  const dni = document.getElementById("paciente-dni").value.trim();

  if (!fecha) {
    mostrarMensajeReserva("Selecciona una fecha válida antes de confirmar.", "error");
    return;
  }
  if (!state.horarioSeleccionado) {
    mostrarMensajeReserva("Elige un horario con cupos disponibles en la cuadrícula.", "error");
    return;
  }
  if (paciente.length < 3) {
    mostrarMensajeReserva("Ingresa el nombre completo del paciente.", "error");
    document.getElementById("paciente-nombre").focus();
    return;
  }
  if (!/^\d{8,12}$/.test(dni)) {
    mostrarMensajeReserva("Ingresa un número de documento válido (8 a 12 dígitos).", "error");
    document.getElementById("paciente-dni").focus();
    return;
  }

  const centro = ESTABLECIMIENTOS.find((c) => c.id === centroId);
  const nuevaReserva = {
    id: `RES-${Math.floor(1000 + Math.random() * 9000)}`,
    centroId,
    centroNombre: centro.nombre,
    especialidad,
    fecha,
    hora: state.horarioSeleccionado,
    paciente,
    dni
  };

  state.reservas.unshift(nuevaReserva);
  state.horarioSeleccionado = null;
  document.getElementById("form-reserva").reset();
  document.getElementById("reserva-centro").value = centroId;
  actualizarEspecialidadesReserva();
  document.getElementById("reserva-especialidad").value = especialidad;
  document.getElementById("reserva-fecha").value = fecha;

  renderizarHorarios();
  renderizarListaReservas();
  mostrarMensajeReserva(`Reserva ${nuevaReserva.id} confirmada correctamente para ${paciente}.`, "success");
}

function renderizarListaReservas() {
  const contenedor = document.getElementById("lista-reservas");
  const contador = document.getElementById("contador-reservas");

  contador.textContent = String(state.reservas.length);
  contenedor.innerHTML = "";

  if (state.reservas.length === 0) {
    contenedor.innerHTML = `<p class="muted-note">No tienes reservas activas en este momento.</p>`;
    return;
  }

  state.reservas.forEach((reserva) => {
    const item = document.createElement("article");
    item.className = "reservation-item";
    item.innerHTML = `
      <h4>${reserva.especialidad} · ${reserva.fecha} (${reserva.hora})</h4>
      <p><strong>Centro:</strong> ${reserva.centroNombre}</p>
      <p><strong>Paciente:</strong> ${reserva.paciente} · Código ${reserva.id}</p>
      <div class="reservation-actions">
        <button type="button" class="btn btn-secondary btn-sm" data-cancelar="${reserva.id}">
          Cancelar reserva
        </button>
      </div>
    `;

    item.querySelector("[data-cancelar]").addEventListener("click", () => {
      state.reservas = state.reservas.filter((r) => r.id !== reserva.id);
      renderizarListaReservas();
      renderizarHorarios();
      mostrarMensajeReserva(`Se liberó el cupo de la reserva ${reserva.id}.`, "success");
    });

    contenedor.appendChild(item);
  });
}

/* PERFIL 3: Chatbot flotante en esquina inferior (simulación IA) */
function inicializarChatbot() {
  const bubble = document.getElementById("chatbot-bubble");
  const closeBtn = document.getElementById("btn-cerrar-bot");
  const form = document.getElementById("chatbot-form");
  const input = document.getElementById("chatbot-input");

  agregarMensajeBot(
    "Hola, soy tu asistente de Salud al Día (simulación IA). Te ayudo con pasos simples sin perderte. ¿Qué deseas hacer?",
    { texto: "Ir a Reservas", accion: () => cambiarVista("reservas") }
  );

  bubble.addEventListener("click", () => {
    const panel = document.getElementById("chatbot-panel");
    abrirChatbot(panel.hidden);
  });

  closeBtn.addEventListener("click", () => abrirChatbot(false));

  document.querySelectorAll(".chip-btn").forEach((chip) => {
    chip.addEventListener("click", () => {
      responderChatbot(chip.dataset.prompt);
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const texto = input.value.trim();
    if (!texto) return;
    input.value = "";
    responderChatbot(texto);
  });
}

function abrirChatbot(abrir) {
  const panel = document.getElementById("chatbot-panel");
  const bubble = document.getElementById("chatbot-bubble");

  panel.hidden = !abrir;
  bubble.setAttribute("aria-expanded", String(abrir));

  if (abrir) {
    document.getElementById("chatbot-input").focus();
  }
}

function agregarMensajeUsuario(texto) {
  const log = document.getElementById("chatbot-messages");
  const msg = document.createElement("div");
  msg.className = "chat-msg user";
  msg.textContent = texto;
  log.appendChild(msg);
  log.scrollTop = log.scrollHeight;
}

function agregarMensajeBot(texto, botonAccion = null) {
  const log = document.getElementById("chatbot-messages");
  const msg = document.createElement("div");
  msg.className = "chat-msg bot";

  const p = document.createElement("div");
  p.textContent = texto;
  msg.appendChild(p);

  if (botonAccion) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chat-action-link";
    btn.textContent = botonAccion.texto;
    btn.addEventListener("click", botonAccion.accion);
    msg.appendChild(btn);
  }

  log.appendChild(msg);
  log.scrollTop = log.scrollHeight;
}

function responderChatbot(textoUsuario) {
  agregarMensajeUsuario(textoUsuario);
  const consulta = textoUsuario.toLowerCase();

  if (consulta.includes("establecimiento") || consulta.includes("centro") || consulta.includes("clinica") || consulta.includes("hospital")) {
    agregarMensajeBot(
      "Paso 1: Abre la vista de Establecimientos médicos. Paso 2: Toca una tarjeta para ver horario, espera y seguros.",
      { texto: "Abrir Establecimientos", accion: () => cambiarVista("establecimientos") }
    );
    return;
  }

  if (consulta.includes("cancel") || consulta.includes("revisar") || consulta.includes("mis reservas")) {
    agregarMensajeBot(
      `Actualmente tienes ${state.reservas.length} reserva(s) activa(s). Puedes verlas y cancelarlas en el panel derecho de Reservas.`,
      { texto: "Ver mis reservas", accion: () => cambiarVista("reservas") }
    );
    return;
  }

  if (consulta.includes("cita") || consulta.includes("reserv") || consulta.includes("horario") || consulta.includes("quiero reservar")) {
    const centroEncontrado = ESTABLECIMIENTOS.find((c) =>
      consulta.includes(c.nombre.toLowerCase()) || consulta.includes(c.distrito.toLowerCase())
    );

    agregarMensajeBot(
      "Te guío en 3 pasos: 1) Elige centro y fecha, 2) Toca una hora disponible en celeste/blanco, 3) Escribe tu nombre y DNI.",
      {
        texto: centroEncontrado ? `Preparar reserva en ${centroEncontrado.distrito}` : "Ir al formulario de reserva",
        accion: () => {
          cambiarVista("reservas");
          if (centroEncontrado) {
            document.getElementById("reserva-centro").value = centroEncontrado.id;
            actualizarEspecialidadesReserva();
            renderizarHorarios();
          }
        }
      }
    );
    return;
  }

  agregarMensajeBot(
    "Puedo llevarte directamente a ver establecimientos médicos o ayudarte a reservar o cancelar una cita. Elige una opción:",
    { texto: "Empezar una reserva", accion: () => cambiarVista("reservas") }
  );
}
