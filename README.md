# Ruta del Product Engineer

Juego abierto para que cualquier persona aprenda ingeniería de producto: un mapa con mundos, lecciones cortas con retos, una misión final y mundos explorables pieza por pieza. No lleva datos personales ni de ninguna empresa: los ejemplos son genéricos.

- Publicado: https://andrescollazosc.github.io/engineer-game/. Cada push a `main` corre los tests, compila y publica (`.github/workflows/pages.yml`).
- La versión original de un solo archivo sigue en https://andrescollazosc.github.io/engineer-game/legacy/.

## Correr el proyecto

Necesita Node 22.

```bash
npm install
npm run dev        # servidor de desarrollo
npm test           # tests (Vitest + Testing Library)
npm run build      # typecheck + build a dist/
npm run preview    # sirve dist/ como lo serviría GitHub Pages
```

## Estructura

```text
src/
  app/                  App, encabezado y qué ventana está abierta
  content/
    worlds/<id>.json    el contenido de cada mundo: aquí se agregan preguntas
    route.json          el orden de los mundos en el mapa
    schema.ts           la forma del JSON (Zod)
    validate.ts         reglas que el schema solo no ve (índices, piezas que existen)
  features/
    progress/           estado del juego, reglas de XP, perfiles, guardar, exportar/importar
    profiles/           ventana de perfiles
    map/                el mapa con el robot
    world-panel/        la tarjeta del mundo elegido
    radar/              el radar de nivel
    quiz/               retos, examen de nivel, lecciones y misión final
    explorable/         mundos explorables: máquina de estados, escena y guía
  shared/               modal, confeti, texto con negrita, barajar
legacy/index.html       el juego original de un solo archivo (se publica en /legacy/)
```

## Agregar o cambiar preguntas

Todo el contenido está en `src/content/worlds/<id>.json`, y esos archivos son la fuente: se editan a mano. Si el JSON está mal (una respuesta que apunta a una opción que no existe, una pieza que no está), `npm test` y `npm run build` fallan y dicen el archivo y el lugar exactos.

Cada mundo trae **bancos** más grandes que una partida, y cada ronda sortea del banco para que repetir no sea ver lo mismo:

| Banco | Tamaño mínimo | Sale por ronda |
|---|---|---|
| Examen de nivel | 12 preguntas | 3 |
| Retos de cada lección (6 lecciones) | 8, de al menos 3 tipos | 4 |
| Preguntas de cada pieza explorable | 14 | 8 |
| Averías del modo diagnóstico | 8 | 4 |

Cada pieza explorable se aprueba con el 75 % de su ronda (6 de 8). El mejor puntaje queda en el mapa con una etiqueta: rojo hasta el 20 %, naranja hasta antes del 75 %, amarillo entre 75 y 79 % (aprueba) y verde desde el 80 %.

Las rondas están en `src/features/progress/rules.ts` y los mínimos en `src/content/banks.test.ts`. Para revisar un solo mundo: `npx vitest run src/content/banks.test.ts -t "banco de eval"`.

Los ids de lección (`a1`, `e3`…) guardan las estrellas de cada jugador: no se cambian ni se repiten entre mundos.

Tipos de reto en las lecciones (`type`):

| Tipo | Qué es | Respuesta |
|---|---|---|
| `mc` | elegir una opción | `answer`: índice en `options` |
| `bug` | encontrar la línea con el error | `answer`: índice en `options` (no se baraja) |
| `multi` | elegir todas las que apliquen | `answers`: lista de índices |
| `order` | ordenar pasos | `options` se escribe en el orden correcto; el juego baraja |
| `match` | clasificar cada ítem | `items`: `[texto, índice de categoría]` |

En las tarjetas de lección, `**así**` se muestra en negrita.

## Diferencias con la versión original

- Todos los mundos tienen examen, 6 lecciones, misión final y mundo explorable, con bancos de preguntas más grandes.
- La misión final se califica con la rúbrica (autoevaluación). La original la calificaba Claude solo dentro de claude.ai; en GitHub Pages ya era autoevaluación.
- No hay sincronización con la base de datos de claude.ai: el progreso vive en el navegador, con exportar e importar.

## Perfiles y progreso

- Todo se guarda en `localStorage`, con las mismas claves que la versión original, así que nadie pierde su progreso: `ruta-pe-profiles` (lista de perfiles), `ruta-pe-v1` (primer perfil) y `ruta-pe-v1:<id>` (los demás).
- Exportar descarga un `.json`; importar lo valida antes de reemplazar.
