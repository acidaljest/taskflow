# TaskFlow — Aplicación de Gestión de Tareas

Proyecto de evaluación del Módulo 4: Programación avanzada en JavaScript.

## Objetivo

TaskFlow es una aplicación web interactiva para crear, editar, completar, eliminar, filtrar y controlar tareas con fecha límite.

El proyecto integra los principales contenidos solicitados en la evaluación:

- Programación Orientada a Objetos (POO).
- JavaScript ES6+.
- Manipulación dinámica del DOM.
- Eventos de usuario.
- Asincronía con `setTimeout`, `setInterval`, `async/await`.
- Consumo de API mediante `fetch()`.
- Persistencia local mediante `localStorage`.
- Manejo de errores con `try/catch`.

## Estructura

```text
taskflow/
├── index.html
├── styles.css
├── app.js
└── README.md
```

## Funcionalidades

### Gestión de tareas

- Crear tareas.
- Editar tareas.
- Completar y reabrir tareas.
- Eliminar tareas.
- Filtrar por estado.
- Mostrar fecha de creación y fecha límite.
- Mostrar contador regresivo hasta la fecha límite.

### Programación Orientada a Objetos

Se implementan dos clases:

- `Tarea`: representa una tarea y contiene métodos para cambiar su estado y obtener su identificador para eliminación.
- `GestorTareas`: administra la colección de tareas mediante métodos para agregar, eliminar, buscar y actualizar.

### ES6+

Se utilizan:

- `let` y `const`.
- Template literals.
- Arrow functions.
- Destructuring.
- Spread operator.
- Rest parameters.
- Clases.

### DOM y eventos

Se utilizan eventos:

- `submit` para crear y editar tareas.
- `click` para completar, editar y eliminar.
- `keyup` para el contador de caracteres.
- `mouseover` para mejorar la interacción visual.
- `change` para el filtro.

### Asincronía

- `setTimeout()` simula un retardo al guardar una nueva tarea y controla la duración de las notificaciones.
- `setInterval()` actualiza cada segundo los contadores regresivos.
- `async/await` gestiona las peticiones a la API.

### API y almacenamiento

La aplicación utiliza JSONPlaceholder como API de ejemplo para obtener y enviar tareas mediante `fetch()`.

También utiliza `localStorage` para conservar las tareas en el navegador.

> JSONPlaceholder es una API de prueba: las solicitudes POST simulan la creación de datos, pero no funcionan como una base de datos permanente. Por eso la persistencia real de TaskFlow se realiza mediante `localStorage`.

## Cómo ejecutar

1. Descarga o clona el proyecto.
2. Abre la carpeta en Visual Studio Code.
3. Abre `index.html` en el navegador. Se recomienda utilizar Live Server.
4. También puedes abrir las herramientas de desarrollador con `F12` para revisar la consola.

## Requisitos técnicos cubiertos

| Requisito | Implementación |
|---|---|
| POO | Clases `Tarea` y `GestorTareas` |
| ES6+ | `const`, `let`, clases, template literals, arrow functions, destructuring, spread/rest |
| DOM | Renderizado dinámico de tareas |
| Eventos | `submit`, `click`, `keyup`, `mouseover`, `change` |
| Asincronía | `setTimeout`, `setInterval`, `async/await` |
| API | `fetch()` + JSONPlaceholder |
| Almacenamiento | `localStorage` |
| Errores | `try/catch` en peticiones API |
| Validaciones | Descripción, fecha y fecha futura |
| Interactividad | Edición, eliminación, filtros, estados y contador |

## Nota sobre la evaluación

El proyecto está organizado para que cada requisito de la consigna pueda identificarse directamente dentro de `app.js`. Los comentarios numerados permiten localizar rápidamente cada bloque durante la revisión.

## Autor

Carolina — Bootcamp Desarrollo Front-End
