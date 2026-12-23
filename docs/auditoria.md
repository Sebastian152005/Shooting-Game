# Auditoría final del estado actual

Actualizada: 23 de octubre de 2026. Alcance: estructura, dependencias, lógica, recursos, interfaz, almacenamiento, servidor local y composición en Chromium.

## Organización y código

- Entrada única `index.html`; HTML secundario, CSS, JavaScript y recursos en carpetas propias dentro de `src/`.
- Dominio, aplicación, infraestructura, presentación y arranque separados. Servicios inyectados en la sesión y almacenamiento recibido por los ajustes.
- Reglas internas ejecutables sin navegador; renderizado separado de actualización y entidades con identificadores de sprites.
- Rutas actualizadas y fuente única de estilos CSS.
- Reutilización de imágenes y medios, un solo bucle y protección ante diferencias negativas de tiempo.
- Máquina de estados pura para el ciclo de oleadas y fixtures de prueba separadas de los casos de uso.
- Director de encuentros liviano y declarativo para los niveles 1–4, con cola propia, telemetría opcional y retorno compatible al sistema clásico desde el nivel 5.
- Semilla fresca por partida normal e inyectable en pruebas, variaciones deterministas controladas e historial antirrepetición de tres firmas con fallback seguro.
- `GameSession` agrupado, puerto `InputState` compartido y controles táctiles accesibles.
- Cápsulas de energía acumulable desde cero, pulso defensivo instantáneo contra proyectiles y meteoritos, primeros duelos de jefe limpios y ráfagas orbitales progresivas desde el tercero.
- Energía ambiental independiente de enemigos, feedback sonoro diferenciado y meteoritos continuos con movimiento físico escalable.
- Jefe con silueta reforzada, reactor animado, módulos laterales, anillos orbitales y vida segmentada.
- Un único punto de entrada ES Module por página y grafo de imports comprobado.

## Regresiones comprobadas

- Espera inicial, entradas escalonadas, preferencia por slots libres y fallback finito bajo alta ocupación.
- Formación inicial ordenada en la banda superior; patrullas comunes con descenso continuo, progresivo y acotado incluso al rebotar o cruzarse.
- Descenso de patrullas comunes perceptible a corto plazo, sin salto inicial y con mayor recorrido vertical seguro en el nivel 1.
- Identidades diferenciadas en niveles 1–4: fundamentos arcade, formaciones móviles, cazadores y predicción con incursiones.
- Identidad legible desde la primera micro-oleada de cada nivel, con especialistas adelantados en niveles 3 y 4.
- Micro-oleadas con fases de introducción, práctica, sorpresa, combinación, clímax y alivio; filas, pinzas, diagonales, escalonados, ondas y flancos, además de variaciones controladas de lado, orientación, orden, separación, demora, cantidad y dirección.
- Respiraciones internas de 0,5–1 s, clímax de al menos dos decisiones compatibles y alivio final exacto de 1,5 s.
- Presupuesto de amenaza respetado, ataques incompatibles rechazados, variantes consecutivas no repetidas cuando existe alternativa y cola dirigida acotada.
- Anticipación y resolución con señales sonoras ligeras; daño comunicado con color y dirección de procedencia sin texto invasivo.
- Ondas, zigzag, incursiones, especialistas y jefes conservan sus trayectorias diferenciadas sin descenso aditivo.
- Cola de refuerzos acotada y drenada durante ciclos repetidos de destrucción y reemplazo.
- Perfiles de supervivientes conservados al subir de nivel.
- Impactos continuos, consumo único de proyectiles y daño a ovnis visibles durante su entrada.
- Avisos cancelables, huecos reservados y coordinación de cargas peligrosas.
- Jefe que espera a los ovnis pendientes; ataques por vida sin anuncios de fases.
- Pausa y Game Over detienen avances y evitan anuncios superpuestos. Reinicio con clic o Enter.
- Sonido abajo a la derecha, del mismo tamaño que en el menú y disponible en partida solo durante la pausa.
- Persistencia y retorno al menú con ajustes y récord actualizados; manejo de almacenamiento no disponible.
- Foco visible, diálogo, Canvas identificado y movimiento reducido en animaciones ornamentales.
- Servidor con MIME y rangos multimedia, manejo de solicitudes inválidas y exclusión de archivos privados.

## Evidencia

`npm test`: **151 pruebas** —12 del director de encuentros, 101 de regresión del juego, 5 de entrada, 3 de sesión, 7 de progresión, 4 de eventos ambientales, 2 del grafo ESM, 14 de estructura y 3 de servidor—, con escenarios determinados. Incluye reproducibilidad con semilla explícita, diversidad sobre 24 semillas, ventana antirrepetición, temporización de respiración y alivio, telemetría y feedback, además de una simulación dirigida prolongada que cruza las cuatro identidades sin deadlock ni crecimiento ilimitado de colas.

El ensayo Chromium recorre por HTTP el menú, ajustes, inicio, pausa, audio, entradas, formación superior y descenso medible del nivel 1, movilidad del nivel 2, cazadores del nivel 3, predicción del nivel 4, presupuesto activo, cruce frontal de ovnis, reposición clásica de una baja, controles táctiles accesibles, aparición y recolección ambiental de energía, sonidos diferenciados del pulso, caída continua y renderizado de meteoritos, jefe reforzado, combate, tamaño 360 × 780 con densidad 2, recompensa persistente, Game Over, reinicio y retorno al menú. Ejecuta la ruta A por los niveles 1–4, la ruta B por los niveles 1–4 con capturas de cada apertura y clímax, y la ruta C por los niveles 1–2; las tres semillas producen rutas distintas y se mantienen bajo el presupuesto de amenaza. Detecta excepciones JavaScript y recursos locales fallidos. Publica capturas únicamente cuando termina y registra el resultado en `tests/artifacts/browser-smoke-report.json`.

La ejecución final en Chrome 155 completó el recorrido sin excepciones JavaScript ni recursos locales fallidos. El runner desactiva Graphite y sus cachés persistentes para evitar el conflicto de `DawnGraphiteCache` observado en entornos aislados, y conserva un reporte independiente de cualquier fallo de infraestructura.

Comandos y requisitos en [README](../README.md); contratos en [arquitectura](arquitectura.md).

## Límites

Estos resultados respaldan los casos cubiertos; no prueban todas las combinaciones, dispositivos o navegadores. Balance, diversión y lectura visual requieren más partidas reales. Chromium no certifica Safari o Firefox. Los controles táctiles requieren validación adicional en dispositivos físicos.

Los medios dependen del soporte y las políticas del navegador. La aplicación usa ES Modules y requiere HTTP. El servidor incluido es de desarrollo.

No se declara funcionamiento al 100 %. El resultado es una organización verificable, correcciones concretas y una base de regresión reproducible.
