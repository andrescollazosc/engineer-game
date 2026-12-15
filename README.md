# Ruta del Product Engineer

Juego abierto para que cualquier persona aprenda ingeniería de producto: un mapa con mundos, lecciones cortas con retos y una misión final por mundo. No lleva datos personales ni de ninguna empresa: los ejemplos son genéricos.

- Página publicada (privada): https://claude.ai/artifact/KmR2q1hY4RTuwvNEwp38P9
- Fuente: `index.html` (un solo archivo: estilos, contenido y lógica).
- Para publicar cambios, pedirle a Claude que republique este `index.html` sobre el artifact
  `97f8081d-e7b5-4e49-b473-92ee9d2de9c0`.
- El progreso de cada jugador es privado: con sesión de claude.ai se guarda en su cuenta; sin sesión, en su navegador.
- Para abrirlo a otros: menú Share del artifact en claude.ai.

## Mundos

| Mundo | Estado |
|---|---|
| Descubrir | Examen de nivel + **Campamento de descubrimiento** (7 herramientas, simulación y modo guía) |
| Especificar | Examen de nivel + **Estudio de planos** (7 piezas de una spec, simulación y modo revisor) |
| Construir con agentes | 6 lecciones + misión final + **Mundo Harness** (taller explorable: 7 piezas, guía, simulación y modo mecánico) |
| Medir la IA | 6 lecciones + misión final + **Laboratorio de evals** (7 instrumentos, simulación y modo diagnóstico) |
| Entregar | Examen de nivel + **Plataforma de lanzamiento** (7 estaciones: PR pequeño, review, pruebas automáticas, feature flag, lanzamiento gradual, monitoreo y flujo; simulación y modo control de vuelo) |
| React (bonus) | Examen de nivel + **Taller de interfaces** (7 piezas: componentes, JSX, props, estado, efectos, servidor o cliente y el ciclo de render, comparadas con Angular; simulación y modo depuración) |

## Formato de mundo explorable

Los mundos explorables comparten un motor (`XW` en el código): para agregar uno nuevo basta con un objeto de datos (piezas, mensajes, preguntas, simulación, averías) y sus dibujos. Cada uno tiene: una escena dibujada propia, un guía que explica con mensajes cortos,
piezas que se encienden una por una (explicación + una pregunta), una simulación de todo junto y un modo de diagnóstico.

## Perfiles y progreso

- Arriba a la izquierda de las estadísticas está el perfil activo (avatar + nombre). Al tocarlo se abre el panel de perfiles: crear, cambiar, editar, borrar, y exportar o importar el progreso como archivo `.json`.
- La primera visita sin progreso pregunta "¿Quién juega?". Quien ya tenía progreso entra como "Jugador 1" sin perder nada.
- Todo se guarda en `localStorage` del navegador: `ruta-pe-profiles` (lista de perfiles), `ruta-pe-v1` (progreso del primer perfil) y `ruta-pe-v1:<id>` (los demás). No hay base de datos.
- Para desplegarlo en GitHub Pages basta con subir `index.html`. Fuera de claude.ai no existe `window.claude`: el progreso queda solo en el navegador y la exportación usa una descarga normal.
- Dentro de claude.ai, el primer perfil además se sincroniza con la base de datos del artifact por usuario, y exportar usa el permiso `downloads` del visor.
