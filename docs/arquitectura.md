# Arquitectura de Shooting-Game

Se aplica el principio de dependencias hacia las reglas internas descrito en [The Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html). No se presupone una edición «2026»: se aplica ese principio a un juego pequeño de Canvas sin frameworks.

## Responsabilidades

| Ubicación | Responsabilidad |
| --- | --- |
| `src/js/domain/` | Geometría, colocación, impactos, energía, peligros, recompensas, recorridos, perfiles y estados de oleada. Reglas sin DOM ni medios. |
| `src/js/application/` | Sesión, entrada abstracta, tiempos, progresión, eventos ambientales, energía, recompensas, apariciones, ataques y entidades. Servicios recibidos por inyección. |
| `src/js/presentation/` | Dibujo, HUD, diálogo, controles de sonido y adaptación del Canvas. |
| `src/js/infrastructure/` | Entrada, almacenamiento, recursos, reproducción y reloj del navegador. |
| `src/js/bootstrap/` | Construcción de servicios y conexión de módulos para cada página. |
| `src/js/config.js` | Datos de configuración compartidos. |

El dominio no depende de la aplicación. La aplicación recibe reglas y servicios; no crea imágenes, audio o diálogos, ni accede directamente a `window`, `document` o `localStorage`. Los adaptadores se conectan al arrancar.

## Contratos

`createGame(services)` recibe `config`, `rules`, `assets`, `storage`, `settings`, `platform` y `randomFloat`. El reloj y los frames llegan mediante `platform.now`, `requestFrame` y `cancelFrame`. Almacenamiento y ajustes son objetos sustituibles en pruebas.

Las entidades guardan identificadores de sprites y estado de combate. Presentación resuelve las imágenes desde el catálogo. Renderizado y simulación están separados. Reiniciar reutiliza los medios cargados y mantiene un único bucle.

El ciclo de oleadas es una máquina de estados de dominio con transiciones explícitas: `intro → wave → boss-pending → boss → recovery → wave`. Una transición no declarada falla inmediatamente; aplicación coordina cuándo emitir cada evento, pero no redefine la regla.

`GameSession` agrupa colecciones, índices, ciclo de vida, progresión, jefe, combo y efectos. La fachada plana de `Game` es un adaptador temporal que conserva compatibilidad mientras cada sistema migra hacia esos grupos.

`encounters.js` define como datos las composiciones de los niveles 1–4 y mantiene puras la selección ponderada de variantes, su materialización desde una semilla, la firma antirrepetición, el coste de amenaza, las incompatibilidades y la conversión a tickets. La variación controlada puede cambiar lado inicial, orientación, orden, separación, demora, cantidad y dirección sin alterar las reglas de cada arquetipo. `encounter-director.js` posee semilla y ciclo de la partida, reloj, historial de las tres firmas recientes, fase, presupuesto y cola dirigida de la sesión. En producción obtiene una semilla nueva mediante el puerto `platform.runSeed`; las pruebas pueden inyectarla con `setEncounterSeed(seed)` sin consumir ni acoplarse al generador aleatorio del combate. El director no reemplaza las entidades ni sus reglas de combate: entrega tickets a `spawning.js`, que sigue decidiendo si hay capacidad, ruta y posición. En alivio descarta los tickets tardíos de la micro-oleada para producir exactamente 1,5 s de pausa antes del jefe; al pedir un jefe vacía su estado. Los niveles posteriores conservan la cola progresiva clásica.

`formation.js` ofrece políticas puras de colocación: primero busca un slot y una ruta sin conflicto y, cuando la aplicación agota la ventana breve de reintento, calcula el fallback de menor solapamiento. `spawning.js` conserva la responsabilidad de cuándo y dónde crear; una reserva pendiente nunca se convierte en una espera infinita. La apertura del nivel 1 distribuye a los enemigos comunes en una banda superior determinista, con filas solo cuando el ancho lo exige. Entry tiene duración finita y Movement calcula patrulla, onda, zigzag e incursión sin consultar la ocupación de otros enemigos. El descenso continuo está condicionado a `pressure + patrol`, deriva su velocidad base, incremento por nivel y tope desde configuración, y se detiene en el `maxY` ya calculado con la separación del jugador. Las curvas, especialistas e incursiones no reciben ese desplazamiento aditivo; estas últimas mantienen su línea vertical con estado local del propio OVNI, no con una reserva global que pueda bloquear a los demás.

La telemetría del director expone nivel, identidad, encuentro, variante, semilla, las tres firmas recientes, fase, enemigos activos, amenaza estimada, presupuesto, tickets pendientes, tiempo desde el último pico y arquetipos. El HUD de depuración la dibuja solo cuando `setEncounterDebug(true)` lo habilita; permanece fuera de la interfaz normal. Aplicación emite estados breves de anticipación, resolución y daño; infraestructura reproduce sus señales sonoras y presentación dibuja el indicador cromático y direccional del impacto sin introducir decisiones de juego en el Canvas.

`InputState` es el puerto común para teclado y controles táctiles. Distingue fuentes simultáneas, acciones sostenidas y comandos de un solo uso; jugador, pausa y pulso consumen el mismo contrato sin conocer el dispositivo.

La progresión persistente usa un esquema versionado y migraciones puras. Energía y recompensas se calculan en dominio; `localStorage`, el diálogo y el Canvas son adaptadores de infraestructura y presentación. El esquema 4 migra la antigua carga inicial y el capacitor de recarga a radio de pulso, garantizando que toda misión comience con el acumulador vacío y que la activación sea inmediata.

`hazards.js` calcula perfiles ambientales y perfiles de meteoritos invocados por jefes sin conocer entidades ni Canvas. `world-events.js` agenda energía, peligros y ráfagas orbitales usando tiempo de juego; `Meteor` contiene únicamente su ciclo de vida físico —aceleración, deriva, impacto y destrucción— y delega el dibujo y el audio. La presentación observa el estado de advertencia del director sin controlar la aparición. Esta separación permite balancear frecuencia, velocidad, resistencia y progresión por encuentro mediante configuración.

`targeting.js` contiene las reglas puras de detección, intercepción y giro. El OVNI común mantiene la presión arcade con un láser vertical por cooldown, sin exigir una alineación predictiva; la predicción queda reservada para agresores y tiradores que muestran un aviso antes de comprometer su trayectoria. El cazador es el único arquetipo autorizado a corregir la trayectoria después del lanzamiento, durante una ventana limitada y con un presupuesto de un proyectil teledirigido activo en oleadas normales. La aplicación decide cuándo preparar el ataque y la presentación asigna a común, cazador y controlador sus identificadores visuales verde, magenta y cian, respectivamente.

Los contratos se expresan con objetos JavaScript y pruebas, sin interfaces TypeScript ni contenedor de inyección. La sesión sigue siendo una fachada compartida por sistemas y entidades; esto simplifica integrar el juego existente, aunque exige disciplina al añadir métodos. No equivale a una separación formal de módulos de un motor grande.

## Páginas

`index.html` es la única página en la raíz. `src/html/game.html` declara `<base href="../../">` para resolver recursos desde la raíz del proyecto. El menú obtiene el destino de su enlace. Recursos y CSS están en sus carpetas dentro de `src/`.

Cada HTML declara un único punto de entrada `type="module"`. `game-entry.js` y `menu-entry.js` son composition roots con imports laterales explícitos; los módulos internos se registran todavía en `globalThis.ShootingGame` como seam de compatibilidad. Esta transición permite un grafo ESM verificable sin bundler ni descargas.

## Verificación de límites

`tests/project.test.cjs` verifica sintaxis, rutas, carpetas, dependencias, transiciones y construcción de sesiones con servicios sustituidos. Las fixtures reutilizables viven en `tests/support/`. Las pruebas de juego cubren comportamiento y regresiones; `tests/encounter-director.test.cjs` cubre identidades, reproducibilidad y diversidad estadística de semillas, ventana antirrepetición, presupuesto, incompatibilidades, coreografía, respiraciones, alivio, feedback y simulación prolongada. Chromium comprueba la composición con DOM, recursos, entrada, sonido, persistencia y tres rutas sembradas: dos recorren niveles 1–4 y una tercera niveles 1–2; además conserva evidencia visual de aperturas y clímax. Su runner publica capturas solo tras completar todo el recorrido y registra por separado el estado de la última ejecución.

Una regla que depende solo de datos pertenece al dominio. La coordinación temporal pertenece a aplicación. Acceder al navegador corresponde a infraestructura o presentación y se conecta desde bootstrap.
