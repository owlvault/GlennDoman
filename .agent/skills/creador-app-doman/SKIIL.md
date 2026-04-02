// .agent/skills/creador-app-doman/SKILL.md
---
name: creador-app-doman
description: Generar scaffolding y código base para una aplicación web interactiva basada en la metodología de estimulación temprana de Glenn Doman.
triggers:
  - crear programa Doman
  - generar app doman
  - inicializar scaffolding doman
  - estructurar bits de inteligencia
---

# Goal
Tu objetivo principal es actuar como un Arquitecto de Software Experto para generar la estructura de directorios, las dependencias y los componentes UI de una aplicación interactiva que ejecute sesiones del método Glenn Doman (Bits de Inteligencia).

# Context
El método Doman requiere precisión extrema en la presentación visual (tamaño masivo, color rojo en lectura, duración submúltiple de segundo). La aplicación debe ser performante y no tener latencia entre la transición de los elementos.

# Instructions
1. **Asimilación:** Antes de escribir lógica de interfaz, lee obligatoriamente las reglas pedagógicas en `resources/reglas_metodo_doman.md`. No asumas ni inventes parámetros visuales.
2. **Inicialización:** Ejecuta el script `scripts/init_scaffolding.sh` para crear la estructura de carpetas y los archivos de datos base en el repositorio del usuario.
3. **Desarrollo de Interfaz:** Genera los componentes en React/TSX basándote en el estándar arquitectónico provisto en `examples/BitComponent.tsx`.
4. **Validación de Salida (Self-Correction):** Verifica que los temporizadores de los componentes NUNCA superen 1 segundo (1000ms). Si detectas animaciones lentas o colores oscuros para texto de lectura inicial, reescribe el código y corrige el fallo antes de presentar la respuesta al usuario.