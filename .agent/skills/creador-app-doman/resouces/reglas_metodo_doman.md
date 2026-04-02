// .agent/skills/creador-app-doman/resources/reglas_metodo_doman.md
# Reglas Inmutables del Método Glenn Doman (Conocimiento Base)

Para que la aplicación sea pedagógicamente efectiva y no dañe el proceso de aprendizaje del niño, el código UI generado DEBE cumplir estas reglas:

## 1. Estilo Visual: Lectura
* **Color:** El texto debe ser ROJO puro (`#FF0000`).
* **Fondo:** BLANCO puro (`#FFFFFF`). Cero bordes, cero distracciones.
* **Tipografía:** Fuente San-serif muy gruesa (ej. Arial, Helvetica).
* **Tamaño:** Masivo. Las letras deben ocupar gran parte de la pantalla (usar unidades relativas como `15vw` o `10rem`).
* **Casing:** Todo en minúsculas (excepto nombres propios).

## 2. Estilo Visual: Matemáticas
* Se presentan cantidades reales, no símbolos (hasta etapas avanzadas).
* Se deben usar puntos circulares rojos (`#FF0000`).
* Distribución: Aleatoria (no estructurada como los lados de un dado).

## 3. Mecánica de Exposición (Temporización)
* **Velocidad:** Cada "Bit" debe mostrarse en pantalla por menos de 1 segundo (recomendado `800ms`).
* **Transiciones:** Inmediatas. CERO animaciones de fundido (`fade-in/out`), deslizamiento u otras transiciones CSS. El corte debe ser brusco y directo.