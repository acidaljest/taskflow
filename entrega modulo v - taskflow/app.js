// ============================================================
// TASKFLOW - Proyecto Módulo 4
// POO + ES6+ + DOM + Eventos + Asincronía + Fetch + localStorage
// ============================================================

const API_URL = "https://jsonplaceholder.typicode.com/todos";
const STORAGE_KEY = "taskflow_tasks";

// -------------------------
// 1. CLASE TAREA
// -------------------------
class Tarea {
  constructor({ id, descripcion, estado = "pendiente", fechaCreacion = new Date(), fechaLimite }) {
    this.id = id;
    this.descripcion = descripcion;
    this.estado = estado;
    this.fechaCreacion = fechaCreacion;
    this.fechaLimite = fechaLimite;
  }

  cambiarEstado() {
    this.estado = this.estado === "completada" ? "pendiente" : "completada";
  }

  eliminar() {
    return this.id;
  }
}

// -------------------------
// 2. CLASE GESTOR DE TAREAS
// -------------------------
class GestorTareas {
  constructor(tareas = []) {
    this.tareas = tareas;
  }

  agregar(tarea) {
    this.tareas.push(tarea);
  }

  eliminar(id) {
    this.tareas = this.tareas.filter((tarea) => tarea.id !== id);
  }

  buscar(id) {
    return this.tareas.find((tarea) => tarea.id === id);
  }

  actualizar(id, cambios) {
    const tarea = this.buscar(id);
    if (!tarea) return false;

    Object.assign(tarea, cambios);
    return true;
  }

  totalCompletadas() {
    return this.tareas.filter(({ estado }) => estado === "completada").length;
  }

  totalPendientes() {
    return this.tareas.filter(({ estado }) => estado === "pendiente").length;
  }
}

// -------------------------
// 3. ESTADO DE LA APLICACIÓN
// -------------------------
const gestor = new GestorTareas();
let notificationTimer;
let countdownTimer;

// -------------------------
// 4. REFERENCIAS AL DOM
// -------------------------
const elements = {
  form: document.getElementById("taskForm"),
  taskId: document.getElementById("taskId"),
  description: document.getElementById("description"),
  deadline: document.getElementById("deadline"),
  charCounter: document.getElementById("charCounter"),
  submitBtn: document.getElementById("submitBtn"),
  cancelEditBtn: document.getElementById("cancelEditBtn"),
  taskList: document.getElementById("taskList"),
  emptyState: document.getElementById("emptyState"),
  filterStatus: document.getElementById("filterStatus"),
  notification: document.getElementById("notification"),
  loading: document.getElementById("loading"),
  loadApiBtn: document.getElementById("loadApiBtn"),
  totalTasks: document.getElementById("totalTasks"),
  pendingTasks: document.getElementById("pendingTasks"),
  completedTasks: document.getElementById("completedTasks"),
};

// -------------------------
// 5. UTILIDADES
// -------------------------
const crearId = () =>
  Date.now() + Math.floor(Math.random() * 1000);

const formatearFecha = (fecha) =>
  new Intl.DateTimeFormat("es-CL", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(fecha));

const escaparHTML = (texto) => {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
};

const guardarLocalStorage = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(gestor.tareas));
};

const cargarLocalStorage = () => {
  const datos = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

  datos.forEach((dato) => {
    gestor.agregar(new Tarea(dato));
  });
};

const mostrarNotificacion = (mensaje) => {
  elements.notification.textContent = mensaje;
  elements.notification.classList.add("show");

  clearTimeout(notificationTimer);

  // Requisito de asincronía: la notificación permanece 2 segundos.
  notificationTimer = setTimeout(() => {
    elements.notification.classList.remove("show");
  }, 2000);
};

// -------------------------
// 6. RENDERIZADO DEL DOM
// -------------------------
const renderizar = () => {
  const filtro = elements.filterStatus.value;

  const tareasFiltradas = gestor.tareas.filter(({ estado }) => {
    if (filtro === "all") return true;
    return estado === filtro;
  });

  elements.taskList.innerHTML = "";

  tareasFiltradas.forEach((tarea) => {
    const article = document.createElement("article");
    article.className = `task ${tarea.estado === "completada" ? "task--completed" : ""}`;
    article.dataset.id = tarea.id;

    article.innerHTML = `
      <div>
        <h3 class="task__title">${escaparHTML(tarea.descripcion)}</h3>
        <p class="task__meta">
          Creada: ${formatearFecha(tarea.fechaCreacion)}
          · Límite: ${formatearFecha(tarea.fechaLimite)}
        </p>
        <div class="task__countdown" data-countdown="${tarea.id}"></div>
      </div>

      <div class="task__actions">
        <button class="complete" data-action="toggle" data-id="${tarea.id}">
          ${tarea.estado === "completada" ? "Reabrir" : "Completar"}
        </button>
        <button data-action="edit" data-id="${tarea.id}">Editar</button>
        <button class="delete" data-action="delete" data-id="${tarea.id}">Eliminar</button>
      </div>
    `;

    elements.taskList.appendChild(article);
  });

  elements.emptyState.hidden = tareasFiltradas.length > 0;

  elements.totalTasks.textContent = gestor.tareas.length;
  elements.pendingTasks.textContent = gestor.totalPendientes();
  elements.completedTasks.textContent = gestor.totalCompletadas();

  actualizarContadores();
};

// -------------------------
// 7. CONTADOR REGRESIVO
// -------------------------
const actualizarContadores = () => {
  document.querySelectorAll("[data-countdown]").forEach((elemento) => {
    const tarea = gestor.buscar(Number(elemento.dataset.countdown));
    if (!tarea) return;

    if (tarea.estado === "completada") {
      elemento.textContent = "✓ Tarea completada";
      elemento.className = "task__countdown task__countdown--done";
      return;
    }

    const diferencia = new Date(tarea.fechaLimite) - new Date();

    if (diferencia <= 0) {
      elemento.textContent = "⚠ Fecha límite vencida";
      elemento.className = "task__countdown task__countdown--urgent";
      return;
    }

    const segundos = Math.floor(diferencia / 1000);
    const dias = Math.floor(segundos / 86400);
    const horas = Math.floor((segundos % 86400) / 3600);
    const minutos = Math.floor((segundos % 3600) / 60);

    elemento.textContent = `⏳ ${dias}d ${horas}h ${minutos}min restantes`;
    elemento.className = "task__countdown";
  });
};

// -------------------------
// 8. EVENTO SUBMIT
// -------------------------
elements.form.addEventListener("submit", (event) => {
  event.preventDefault();

  const descripcion = elements.description.value.trim();
  const fechaLimite = elements.deadline.value;
  const id = elements.taskId.value;

  if (!descripcion || !fechaLimite) {
    mostrarNotificacion("Completa todos los campos.");
    return;
  }

  if (new Date(fechaLimite) <= new Date()) {
    mostrarNotificacion("La fecha límite debe ser futura.");
    return;
  }

  if (id) {
    gestor.actualizar(Number(id), {
      descripcion,
      fechaLimite,
    });

    guardarLocalStorage();
    mostrarNotificacion("Tarea actualizada correctamente.");
    resetearFormulario();
    renderizar();
    return;
  }

  // Simulación de retardo asincrónico antes de agregar.
  elements.submitBtn.disabled = true;
  elements.submitBtn.textContent = "Guardando...";

  setTimeout(() => {
    const tarea = new Tarea({
      id: crearId(),
      descripcion,
      fechaCreacion: new Date().toISOString(),
      fechaLimite,
    });

    gestor.agregar(tarea);
    guardarLocalStorage();
    renderizar();
    resetearFormulario();

    elements.submitBtn.disabled = false;
    elements.submitBtn.textContent = "Agregar tarea";

    mostrarNotificacion("Tarea agregada correctamente.");
  }, 500);
});

// -------------------------
// 9. EVENTOS DE CLICK
// -------------------------
elements.taskList.addEventListener("click", (event) => {
  const boton = event.target.closest("button");
  if (!boton) return;

  const id = Number(boton.dataset.id);
  const accion = boton.dataset.action;
  const tarea = gestor.buscar(id);

  if (!tarea) return;

  if (accion === "toggle") {
    tarea.cambiarEstado();
    guardarLocalStorage();
    renderizar();
    mostrarNotificacion(
      tarea.estado === "completada"
        ? "Tarea completada."
        : "Tarea reabierta."
    );
  }

  if (accion === "edit") {
    iniciarEdicion(tarea);
  }

  if (accion === "delete") {
    gestor.eliminar(id);
    guardarLocalStorage();
    renderizar();
    mostrarNotificacion("Tarea eliminada.");
  }
});

// -------------------------
// 10. EDITAR TAREA
// -------------------------
const iniciarEdicion = (tarea) => {
  const { id, descripcion, fechaLimite } = tarea;

  elements.taskId.value = id;
  elements.description.value = descripcion;
  elements.deadline.value = fechaLimite;
  elements.submitBtn.textContent = "Guardar cambios";
  elements.cancelEditBtn.hidden = false;
  elements.description.focus();

  actualizarContadorCaracteres();
};

// -------------------------
// 11. CANCELAR EDICIÓN
// -------------------------
const resetearFormulario = () => {
  elements.form.reset();
  elements.taskId.value = "";
  elements.submitBtn.textContent = "Agregar tarea";
  elements.cancelEditBtn.hidden = true;
  actualizarContadorCaracteres();
};

elements.cancelEditBtn.addEventListener("click", resetearFormulario);

// -------------------------
// 12. FILTRO
// -------------------------
elements.filterStatus.addEventListener("change", renderizar);

// -------------------------
// 13. KEYUP: CONTADOR DE CARACTERES
// -------------------------
const actualizarContadorCaracteres = () => {
  elements.charCounter.textContent =
    `${elements.description.value.length}/100`;
};

elements.description.addEventListener("keyup", actualizarContadorCaracteres);

// -------------------------
// 14. MOUSEOVER
// -------------------------
elements.taskList.addEventListener("mouseover", (event) => {
  const tareaElement = event.target.closest(".task");
  if (!tareaElement) return;

  tareaElement.title = "Puedes completar, editar o eliminar esta tarea.";
});

// -------------------------
// 15. API
// -------------------------
const cargarTareasDesdeAPI = async () => {
  elements.loading.hidden = false;
  elements.loadApiBtn.disabled = true;

  try {
    const response = await fetch(`${API_URL}?_limit=5`);

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }

    const datos = await response.json();

    // Destructuring y map: convertimos datos externos al modelo de nuestra app.
    const tareasAPI = datos.map(({ id, title, completed }) =>
      new Tarea({
        id: 100000 + id,
        descripcion: title,
        estado: completed ? "completada" : "pendiente",
        fechaCreacion: new Date().toISOString(),
        fechaLimite: new Date(Date.now() + 86400000 * (id + 1)).toISOString(),
      })
    );

    // Spread: incorporamos las tareas recibidas sin reemplazar las existentes.
    gestor.tareas = [...gestor.tareas, ...tareasAPI];

    guardarLocalStorage();
    renderizar();
    mostrarNotificacion("Tareas cargadas desde la API.");
  } catch (error) {
    console.error("Error al consumir la API:", error);
    mostrarNotificacion("No fue posible cargar las tareas desde la API.");
  } finally {
    elements.loading.hidden = true;
    elements.loadApiBtn.disabled = false;
  }
};

elements.loadApiBtn.addEventListener("click", cargarTareasDesdeAPI);

// -------------------------
// 16. GUARDAR UNA TAREA EN LA API
// -------------------------
// JSONPlaceholder simula la creación y devuelve una respuesta,
// pero no persiste los datos de forma permanente.
const guardarTareaEnAPI = async (tarea) => {
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      body: JSON.stringify({
        title: tarea.descripcion,
        completed: tarea.estado === "completada",
      }),
      headers: {
        "Content-type": "application/json; charset=UTF-8",
      },
    });

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error al guardar en API:", error);
    return null;
  }
};

// -------------------------
// 17. INICIALIZACIÓN
// -------------------------
const iniciarAplicacion = () => {
  cargarLocalStorage();
  renderizar();

  // setInterval: actualiza el contador cada segundo.
  countdownTimer = setInterval(actualizarContadores, 1000);

  // Ejemplo de rest operator para demostrar ES6+.
  const registrarInicio = (...mensajes) => {
    console.info(...mensajes);
  };

  registrarInicio(
    "TaskFlow iniciado.",
    "Datos locales cargados:",
    gestor.tareas.length
  );
};

iniciarAplicacion();
