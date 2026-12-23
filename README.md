# Shooting-Game

**WAR IN SPACE**: juego de naves con JavaScript y Canvas, dificultad progresiva, jefes y récord local.

## Ejecutar

Con Node.js 24 o posterior, ejecuta `npm start` y abre `http://127.0.0.1:8080`. No necesitas instalar paquetes ni compilar. La aplicación usa ES Modules nativos, por lo que debe servirse por HTTP; abrir `index.html` mediante `file:` no está soportado. El sonido requiere interacción y soporte multimedia.

## Estructura

```text
index.html                    Entrada y menú principal
src/
  html/game.html              Página de la partida
  css/                        Estilos comunes, menú y partida
  assets/                     Imágenes, audio y vídeo
  js/
    config.js                 Configuración compartida
    domain/                   Reglas puras
    application/              Sesión, simulación y entidades
    infrastructure/           Entrada, medios, almacenamiento y reloj
    presentation/             Canvas, HUD, ajustes y resolución
    bootstrap/                Composición y arranque
tests/                        Pruebas de juego, estructura, servidor y navegador
tools/                        Servidor local de desarrollo
docs/                         Arquitectura, auditoría e ideas pendientes
```

La partida declara una base relativa a la raíz. Cada página carga un único punto de entrada ESM desde `src/js/bootstrap/`; los módulos internos conservan temporalmente `globalThis.ShootingGame` como capa de compatibilidad. CSS tiene una única fuente en `src/css/`.

## Controles

| Acción | Control |
| --- | --- |
| Mover | Flechas izquierda/derecha o A/D |
| Disparar | Mantener Espacio |
| Pulso defensivo | E |
| Pausar | Clic en el Canvas, P o Esc |
| Continuar | Botón Continuar del diálogo |
| Reiniciar tras Game Over | Clic en el Canvas o Enter |

En pantallas táctiles aparecen controles accesibles de movimiento, fuego, pulso y pausa. Cambiar de pestaña o perder el foco pausa la partida. Esc no cierra el diálogo. El sonido aparece abajo a la derecha del menú y, en la partida, solo durante la pausa. Música, efectos, silencio, récord y progresión se guardan cuando el almacenamiento está disponible.

## Combate y pantalla

La partida comienza con una breve espera sin enemigos. Durante los niveles 1–4, un director declarativo organiza micro-oleadas con anticipación, práctica, sorpresa, combinación, clímax y alivio. Las entradas son escalonadas y prefieren slots y rutas libres; si la ocupación impide una colocación ideal, un fallback de menor conflicto garantiza que el refuerzo entre. En el nivel 1, los ovnis comunes aterrizan en una banda horizontal superior ordenada y después descienden de forma visible mientras patrullan. No aparece un anuncio de nivel 1. Los niveles posteriores afectan a los nuevos ovnis y conservan el perfil de los supervivientes.

Cada uno de esos cuatro niveles tiene una identidad visible desde su apertura: fundamentos arcade, formaciones móviles, cazadores y predicción con incursiones. El director combina filas, pinzas, diagonales, escalonados y flancos con variaciones controladas de lado, orden, separación, demora y dirección. Una semilla nueva por partida mantiene distintas las rutas normales; `setEncounterSeed(seed)` permite reproducir exactamente una ruta para depuración y pruebas. El historial descarta las tres firmas recientes cuando hay alternativas, limita la amenaza simultánea mediante un presupuesto por nivel y rechaza combinaciones de ataques incompatibles. Cada nivel incluye una micro-respiración de 0,5–1 s, un clímax táctico y 1,5 s finales de alivio. Desde el nivel 5 continúa el sistema progresivo clásico. La telemetría de desarrollo permanece oculta durante una partida normal y puede alternarse desde la consola con `window.ShootingGame.game.setEncounterDebug(true)`; muestra semilla, variante, historial reciente, amenaza, tiempo desde el último pico y arquetipos activos.

Patrulla, ondas, zigzag e incursiones se introducen por etapas y avanzan de forma independiente: los ovnis pueden cruzarse y nunca se tratan como obstáculos físicos. Solo los enemigos comunes con patrón de patrulla reciben el descenso continuo, con velocidad gradual y límite vertical seguro; los bordes invierten únicamente su dirección horizontal. Ondas, zigzag, incursiones, especialistas y jefes conservan sus trayectorias propias. Los ovnis presionan con disparos simples, controlan espacio mediante abanicos o apuntan con aviso. Destruir al atacante cancela su carga. Los abanicos reservan una zona de escape y las cargas peligrosas se coordinan. Desde el primer nivel cae un flujo continuo de meteoritos sin marcadores artificiales; aceleran, derivan lateralmente y aumentan su resistencia y frecuencia de forma gradual. Los jefes empiezan con mayor resistencia y escalan después de cada victoria.

Al preparar un jefe dejan de entrar refuerzos; los ovnis presentes deben ser eliminados. El jefe cambia ataques según su vida, sin textos de fases. Tras derrotarlo hay una recuperación breve y una elección de mejoras persistentes.

La energía aparece periódicamente como una cápsula ambiental independiente de los enemigos. Cada cápsula añade carga acumulable y la misión siempre comienza en cero. Al completar la barra segmentada, `E` activa el pulso instantáneamente y consume la carga; recoger, activar y desintegrar proyectiles o meteoritos tienen firmas sonoras distintas. El pulso no daña jefes y su radio, coste y recolección pueden mejorar. Durante todos los jefes se suspenden las cápsulas. Los dos primeros son duelos limpios; desde el tercero, el jefe invoca meteoritos limitados y su fase final anuncia una breve ráfaga orbital.

El Canvas ocupa la ventana y adapta sus coordenadas. La resolución interna usa la densidad de píxeles, limitada a 2 para controlar el coste. El vídeo conserva su proporción.

## Verificación

```sh
npm test
npm run check
npm run test:browser
```

`npm test` ejecuta 151 pruebas de juego, director de encuentros, sesión, entrada, progresión, eventos ambientales, módulos, estructura y servidor. `check` comprueba sintaxis, recursos y el grafo ESM. El ensayo de navegador utiliza Chrome o Edge instalado; `CHROME_PATH` permite indicar otro ejecutable Chromium. No usa paquetes externos. Recorre tres partidas reproducibles: A y B cubren los niveles 1–4 y C vuelve a cubrir los niveles 1–2 con otra semilla; además captura las aperturas y los clímax de B. Publica las capturas únicamente después de completar el recorrido y guarda el estado de la última ejecución en `tests/artifacts/browser-smoke-report.json`; estos artefactos están excluidos de Git.

Las pruebas cubren casos concretos y no certifican ausencia absoluta de errores ni sustituyen partidas de evaluación.

Consulta [arquitectura](docs/arquitectura.md), [auditoría final](docs/auditoria.md) e [ideas guardadas](docs/ideas-futuras.md).
