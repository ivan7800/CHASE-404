## v0.31.0 — La campaña también paga

- Cada capítulo completado otorga una recompensa única de 100 ₧; las evaluaciones A y S añaden 50 ₧ y 100 ₧.
- El saldo se comparte con los encargos urbanos y el taller, para financiar reparaciones y mejoras. Repetir un capítulo no vuelve a pagar la recompensa.
- El registro de capítulos recompensados se valida y persiste dentro del guardado de actividades existente, sin borrar datos anteriores.

## v0.27.0 — Silueta y sonido de barrio

- Viviendas del Carmel con tres formas de cubierta distribuidas de forma determinista sobre las parcelas existentes.
- Bruma cálida en el horizonte durante la conducción urbana, conservando la iluminación de los vehículos y los tres ajustes de hora.
- Capas sonoras del tráfico, voces, ladera y puerto con cambios suaves de volumen y filtro según el entorno.

## v0.26.0 — Identidad urbana

- Rótulos legibles en el taller y el garaje que orientan la primera salida del Carmel.
- Zócalos cerámicos y toldos en tres fachadas existentes de Gràcia; portales y cornisas en cuatro manzanas del Eixample.
- Cubiertas escalonadas sobre tres naves del puerto. La decoración comparte la malla estática y no modifica calzadas, colisiones ni vehículos.

## v0.25.0 — Transiciones del Carmel

- Señales de curva tras el taller. El arcén frena el movimiento hacia fuera de la calle y marca el borde sin simular un choque ni dañar el coche. Las fachadas conservan su colisión.
- El casete se recoge despacio o a pie. Si un diálogo empieza mientras conduces deprisa o la policía te persigue, aparece como mensaje de misión y puedes seguir conduciendo.
- Una detención en exploración permite volver al Carmel con una acción explícita. Reiniciar y cerrar escenas evita arrastrar el acelerador o la pausa anterior.

## v0.24.0 — Calles y persecución

- Nuevo paseo pavimentado y arbolado en la salida del Carmel. Se despeja la cámara inicial y se distingue mejor la entrada al taller. Cielo con degradado y detalle cercano de materiales.
- Los giros urbanos a baja velocidad cierran antes y los vehículos en contacto ya no empujan al jugador a través de una fachada.
- El minimapa sigue al jugador y marca la dirección de los objetivos alejados. El botón de mapa general recupera la vista de toda la ciudad.
- Aviso gradual por exceso de velocidad, apariciones de la patrulla más separadas y búsqueda desde la última posición vista. La sirena se amortigua durante la búsqueda y una esquina bloquea la detención.

## v0.23.0 — A pie de calle

- Reconstruidos los cruces, el pavimento y las marcas viales. Acera, terreno y fachadas reciben la iluminación según su orientación.
- Fachadas del Carmel con portales, toldos, contraventanas y galerías. Se retiran escaparates y antenas sueltos y se asienta la silueta del fondo sobre el terreno.
- Gràcia combina calles estrechas, tres nuevos edificios con colisión y una placeta conectada a la acera. El Guinardó gana un paseo y vegetación que enmarca la salida de la calle.
- Los semáforos visibles pasan de la calzada a la acera. La barra urbana mantiene sus controles al alcance y deja más limpia la vista. P y Escape permiten volver al juego después de pausar con el ratón.

## v0.22.0 — Calles en movimiento

- Peatones animados en aceras y tráfico repartido por los barrios.
- Tres encargos del modo libre con entrega a contrarreloj, carga frágil y transporte de un vecino.
- Las patrullas frenan en giros, respetan fachadas y buscan desde la última posición conocida. El HUD avisa de cuánto falta para perderlas.

## v0.21.0 — El turno de noche

- Nuevas introducciones, escenas y consecuencias para la campaña de Gael y Pau.
- Las alternativas del puerto llevan al objetivo anunciado. El inicio y el cierre del último capítulo dependen de lo que se eligió en el anterior.
- Las victorias y sus decisiones se guardan en el mismo registro. Los guardados anteriores siguen siendo compatibles.

## v0.20.0 — Conducción, navegación y campaña

- Ruta por la red de calles, indicador de rumbo y patrullas en el minimapa.
- Puntos de inicio por capítulo y progreso de extracción o evasión después de perder a todas las patrullas.
- Correcciones de marcha atrás, colisiones, cámara junto a fachadas, entrada a coches y arranque con almacenamiento bloqueado.
- Controles táctiles para correr y derrapar, más compatibilidad básica con mando estándar y portada del Carmel.

## v0.19.0 — Geometría y personalidad de los barrios

- Convertidos en planos los cristales de fachadas de Gràcia, Guinardó y Eixample y de viviendas alejadas de calles, con normales hacia el exterior.
- Añadidos dos corredores de tres fachadas en Gràcia y Guinardó, con zócalos y detalles específicos.
- Ciudad de 396.975 a 374.409 vértices; permanecen idénticos los 124 colisionadores de edificios.
- Actualizados plan vigente, estado QA, acta manual y guía de Pages. WebGL real, campaña completa y FPS siguen pendientes.

## v0.18.0 — Recorrido piloto del Carmel

- Tres manzanas contiguas reciben balcones y una fachada comercial con toldo y rótulo.
- Tres tramos de escaleras conectan la pendiente con recorridos peatonales; se añaden barandillas y se comprueban accesibilidad y colisiones.
- La ciudad suma 396.975 vértices, dentro del límite de 400.000.
- Pendiente inspección visual en WebGL, conducción manual y medición real de FPS; se mantiene ALPHA.

## v0.17.0 — Primera muestra de calles y viviendas en pendiente del Carmel

- Tres vías principales y ocho calles locales del Carmel reciben perfiles de calzada y acera más estrechos; el resto de barrios conserva su anchura previa.
- Las casas residenciales se elevan sobre la cota más alta de su huella y reciben zócalos de piedra cuando el terreno cae junto a la fachada.
- Ajustados los límites laterales de coche y peatón para que respeten los nuevos perfiles sin bloquear accesos a las casas.
- Añadidas pruebas de relieve, perfiles viales, colisiones, movilidad a pie y presupuesto de geometría. Prueba visual WebGL y conducción manual pendientes.

## v0.16.0 — Colisiones urbanas y fachadas del Carmel

- Colisión barrida para la huella del coche, deslizamiento por fachadas y comprobación de edificios al caminar o salir del vehículo.
- Parcelas residenciales reubicadas para dejar libre la calzada y eliminar casas superpuestas; cinco edificios de Gràcia, Eixample y puerto apartados de rutas transitables.
- Fachadas orientadas a la calle con zócalos, portales, ventanas, cornisas y toldos en las viviendas más visibles.
- Terreno lejano con malla más espaciada: 381.105 vértices en la ciudad frente a 399.165 en v0.15.0.
- 96 archivos de pruebas correctos y puertas estáticas superadas. Revisión en navegador real y FPS aún pendientes.

## v0.14.5 — Fase 11.21 · Identidad de barrios
- Remates arquitectónicos en 12 edificios del Eixample, 7 cubiertas industriales del puerto y 8 almenas de Montjuïc.
- Nuevos elementos solo sobre estructuras existentes, sin modificar carreteras, colisiones o conducción.
- Añadidas pruebas de geometría y presencia de decoración. Validación visual y FPS reales pendientes.

## v0.14.3 — Fase 11.19 · Siluetas de Barcelona

- Nuevas chimeneas, antenas y depósitos de tejado en 9 fachadas de Gràcia y 8 viviendas del Carmel.
- Geometría exclusivamente sobre cubiertas existentes; sin cambios de físicas, controles, objetivos o colisiones.
- Pruebas de distribución espacial y regresión automatizada. Inspección visual y FPS reales pendientes.

## v0.14.2 — Fase 11.18 · Rostro, manos y calzado de Gael

- Refinado facial por volúmenes, palmas facetadas con dedos y perfil diferenciado de zapatos.
- Regenerados seis GLB modulares sin cambiar pivotes, controles ni físicas.
- Nuevas pruebas de consistencia del personaje; pendiente inspección visual real.

## v0.14.1 — Fase 11.17 · Silueta y ropa de Gael
- Torso de chaqueta remodelado como volumen facetado con cintura, pecho y hombros diferenciados.
- Paneles de tela, cuello, hombros y costuras; exportadas de nuevo las seis piezas GLB del personaje.
- Sin cambios en el rig, la conducción ni los controles. No es un modelo humano esquelético de Blender.
- Validación visual real y campaña completa aún pendientes.

## v0.13.9 — Fase 11.15 — transiciones de animación a pie

- Interpolación temporal de pose entre reposo, caminar y correr, con suavizado independiente del FPS.
- Se reinicia la interpolación al entrar en coche para evitar arrastrar poses previas.
- Cuatro tests nuevos de transición y regresión estática; sin cambios de controles ni físicas.
- El render de WebGL real y la batería global siguen pendientes de certificación.

## v0.13.7 — Fase 11.13 · Animación procedural de Gael

- Alternancia explícita de brazos y piernas, zancada mayor al correr y rebote controlado.
- Pose neutra garantizada al detenerse; pivotes y controles conservados.
- Cinco pruebas específicas nuevas. Sin esqueleto GLB ni captura visual certificada.

## v0.13.6 — Fase 11.12 · Silueta de Gael

- Reconstrucción facial mediante secciones elípticas facetadas (mandíbula, mejillas, coronilla y peinado) en lugar de apilar cubos.
- Brazos y piernas con secciones poligonales de ocho caras y pliegues discretos; sin alterar pivotes, físicas ni controles.
- Revisión de coherencia entre materiales, ropa y orientación de normales de la malla.
- Pruebas de geometría y regresión; inspección visual de WebGL y FPS aún pendientes.

## v0.13.5 — Fase 11.11 · Materiales de vehículos
- Superficies de vidrio y cromados reciben reflejos específicos según cámara y cielo, sin texturas externas ni cambios de geometría.
- Pruebas de regresión de paletas y uniformes del renderizador; pendiente validación WebGL real.
- Física, conducción, controles, misiones y guardados conservados.

## v0.13.4 — Fase 11.10: remasterización de vehículos

- Seis modelos GLB regenerados localmente con parrillas, faros, cromados, espejos, paragolpes y detalles propios de cada carrocería de inspiración setentera y ochentera.
- Código artístico compartido en `src/vehicle-detail.js`, sin alterar física, colisiones, controles ni economía.
- Siete verificaciones nuevas de coherencia GLB frente a las mallas de origen y diferenciación entre modelos.
- Pendiente: inspección artística en navegador real, FPS y aceptación jugable integral.

## v0.13.4 — Fase 11.9: entorno inmediato

- Diez puntos de mobiliario de calle: marquesinas, armarios de servicio y jardineras 3D, sin texturas externas.
- Las piezas se sitúan fuera de los carriles y no alteran las colisiones, las físicas ni los recorridos de misión.
- Se conservan los seis coches GLB y la conducción. La apariencia y los FPS siguen pendientes de comprobar en navegador real.

## v0.13.1 — Fase 11.7: siluetas arquitectónicas 3D

- Galerías con volumen y cornisas superiores en nueve fachadas de Gràcia.
- Remates de cubierta inclinados y canalones en ocho casas del Carmel.
- Las decoraciones permanecen asociadas a sus edificios; no cambian física, calles, tráfico ni colisiones.
- Presupuesto de vértices revalidado; pendientes capturas visuales y FPS reales.

## v0.13.0 — Fase …11296 tokens truncated…ena urbana procedural con siete calles por eje, cruces conectados, manzanas de edificios, ventanas, plaza, pasos de peatones y franja portuaria.
- Añadida conducción libre urbana independiente de la proyección por circuito, con velocidad máxima de 126 km/h, desaceleración al salir de calzada y corrección en bordes.
- Cámara de persecución y minimapa adaptados al distrito. La interfaz oculta información de vueltas y clasificación durante la exploración.
- Añadidas cuatro pruebas de regresión del distrito y la física urbana.
- Aún no se implementan tráfico, policía, misiones, daño ni los nuevos modelos americanos de época.


# CHASE 404 — Fase 3 · El Carmel, Barcelona, 1984 (v0.3.0)

- Sustituido el primer mapa urbano por un barrio ficticio de ladera inspirado en El Carmel.
- Añadidos terreno elevado, calles sinuosas, aceras, muros, escaleras, viviendas y mirador inspirado en el Turó de la Rovira.
- Adaptados minimapa, HUD y textos de inicio a 1984.
- Añadida orientación visual del coche y cámara sensible a la elevación local.
- Se mantienen disponibles las tres pistas heredadas.
- Añadidas pruebas de geometría, calles, salida y manejo urbano.

## 0.4.1 — Fase 2.1, preparación del pipeline 3D
- Añadido generador paramétrico de arquitectura y mobiliario de El Carmel en Blender (`blender/chase_asset_library.py`).
- Exportación GLB aislada en `assets/staging/`, sin sobrescribir los coches publicados.
- Añadido validador independiente que usa el importador real del motor WebGL.
- Documentado contrato de materiales, límites GLB y comprobaciones pendientes.
- Sin cambios intencionados en conducción, misiones o lógica de juego.

## v0.4.2 — Fase 2.2: primer vehículo remasterizado
- Nueva geometría Verenne V8 1984 original para el BLAZE V12; conserva el identificador existente.
- Se integran faros cuádruples, parrilla y parachoques cromados, cristales, techo coupé, espejos, tiradores, molduras y detalles del capó.
- Exportación offline GLB determinista y archivo fuente Blender editable mediante script.
- Pruebas específicas de malla, proporciones y decodificación con importador del videojuego.

## v0.4.3 — Fase 2: paquete de ampliación visual
- El Carmel: nueva colección de farolas, jardineras, arbolado, escaparates, cabinas y antenas.
- Verenne V8: detalles de molduras, matrícula y carrocería; GLB reconstruido.
- Test de ciudad corregido para geometrías grandes.
- 76/76 tests; navegador real bloqueado por políticas del entorno.

## 0.5.2 — Fase 3.3 (2026-10-11)
- Added: `src/road-network.js`, red de puntos y trayectorias por calles del Carmel.
- Changed: policía usa navegación por calles en lugar de orientar directamente hacia el jugador.
- Added: `src/urban-collisions.js`, colisiones arcade con tráfico y patrulla.
- Added: `tests/urban-navigation.test.js`, cuatro pruebas nuevas.
- Verified: 86/86 pruebas de Node, GLB y comprobación sintáctica.
- Known limitations: revisión en navegador, FPS y ruta policial avanzada pendientes.

## v0.5.5 — Fase 3.6
- Cada coche del tráfico posee una identidad de vehículo persistente durante su circulación.
- Cambiar de coche aplica su ficha técnica original, modelo GLB y nombre en el HUD.
- Inicialización segura de daños al abordar el nuevo vehículo.
- Leve balanceo visual al caminar.
- Pruebas unitarias de cambio de identidad, físicas y valores desconocidos.

## v0.5.6 — Fase 3.7 (2026-10-11)
- Added: ciclo determinista de semáforos de prioridad para tráfico ambiental (`src/signals.js`).
- Changed: coches de Gael abandonados permanecen aparcados mientras dure la misión.
- Changed: policía recibe la posición de Gael cuando está a pie.
- Added: tres pruebas de señales, detenciones y automóviles aparcados.
- Verified: 100/100 pruebas automáticas, sintaxis y seis GLB válidos.
- Pending: señalización visual, reglas completas en intersecciones, colisiones peatonales y validación en navegador real.

## 0.5.7 — Fase 3.8 (2026-10-11)
### Added
- Semáforos tridimensionales de estados rojo/ámbar/verde sincronizados con el simulador urbano.
- Prevención básica de atravesar coches cuando Gael camina.
- Tres pruebas de integración de interacciones urbanas.
### Known limitations
- Colisión a pie radial y señalización visual simplificada; pendiente prueba interactiva real.

## 0.5.8 — Fase 3.9: movimiento de Gael

### Added
- Carrera a pie usando el botón de freno de mano.
- Animación procedural de brazos y piernas al caminar.
- Tres pruebas de interacción a pie.

### Fixed
- Avances largos entre frames ya no saltan por encima de vehículos estacionados.
- Movimiento en contacto con un coche permite deslizamiento por el eje libre.

### QA
- `npm test` 106/106, `npm run check` y `npm run assets:validate` PASS.
- Prueba visual interactiva y compatibilidad real aún pendientes.

## 0.5.9 — Auditoría de Fase 3 (2026-10-11)
- Corrección de aparición de Gael al abandonar el coche cuando otro vehículo ocupa la puerta habitual.
- Añadidas dos pruebas de seguridad de descenso y actualización del informe de QA.
- Se mantiene la Fase 3 sin cerrar por pruebas interactivas no ejecutables en este entorno.

## 0.6.0 — Fase 4.1
- Added: corredor Guinardó, malla urbana y arquitectura de transición.
- Changed: minimapa ajustado a la extensión del escenario.
- Tests: conectividad, límites y geometría.

## 0.6.1 — Fase 4.2
- Ruta ficticia conectada a Gràcia con arquitectura y pequeña plaza.
- Misión 02 «El contacto de Gràcia» desbloqueada al completar la primera.
- Minimap recalibrado para incluir ambos barrios.

## 0.6.2 — Fase 4.3 · Eixample (2026-10-11)
- Added: corredor de avenidas ficticias inspirado en el Eixample y manzanas con balcones, comercios y arbolado.
- Added: misión 03 «Las avenidas no olvidan», con tres destinos y límite de 245 segundos.
- Changed: minimapa extendido y capítulos parametrizados en `mission.js`.
- Preserved: misiones 01 y 02, conducción y modos arcade existentes.
- QA: ver `QA_FASE_4_3.md`.

## 0.6.3 — Fase 4.4
- Added: puerto industrial ficticio, almacenes, contenedores y grúas.
- Added: misión 04 «Sombras del puerto».
- Fixed: avance de capítulos 02→03 y 03→04.
- Fixed: minimapa escalable a todos los distritos.

## 0.6.5 — Fase 4.6
- Añadida misión 06 con mecánica de vigilancia estacionaria y regreso al puerto.
- HUD de observación y transición secuencial desde misión 05.
- Añadidas pruebas de vigilancia, velocidad y abandono de la zona.

## 0.6.6 — Fase 4.7 · seguimiento del convoy
- Added: capítulo 07 «La sombra del convoy» y vehículo sospechoso con movimiento determinista por vías portuarias.
- Added: seguimiento durante 14 segundos a 22–95 metros; perder contacto 9 segundos provoca fracaso.
- Changed: progresión, HUD y resultado para la séptima misión.
- Tests: cuatro pruebas nuevas de ruta, seguimiento, fallo y acceso al capítulo.
- Known limitation: no hay NPC conductor ni escenas cinemáticas; falta prueba interactiva de navegador y medir FPS.

## 0.7.1 — Fase 4.12
- Añadida misión 12 «El archivo de los ausentes» con testigo, investigación a pie y entrega del código en el puerto.
- Progresión 11 → 12, texto narrativo y HUD para investigación.
- Tres pruebas de regresión de investigación, victoria y tiempo límite.

## 0.7.2 — Fase 4.13
- Misión 13 «El nombre en la cinta»: contacto, vigilancia estacionaria e investigación final a pie.
- Se revela al inspector corrupto Víctor Salvat; desbloqueo de 12 → 13.
- Corregido el final de una misión cuando su último objetivo es una interacción temporizada.
- Cuatro pruebas específicas añadidas. QA interactivo pendiente.

## 0.7.3 — Fase 4.14 · 2026-10-12
### Added
- Misión 14 «La última decisión»: encuentro a pie, elección espacial explícita y dos desenlaces jugables distintos.
- Guardado local versionado y validado de la decisión final (`chase404.campaign.final-choice.v1`).
- Pruebas de ambas rutas, recuperación de decisión, datos corruptos y derrota por tiempo.
### Changed
- Progresión de campaña ampliada de 13 a 14 misiones.
### Known limitations
- Todavía no hay PNJ 3D del hermano de Gael ni cinemáticas del rescate.
- La decisión de la misión 14 queda preparada para afectar a la misión 15, que aún no está implementada.
- Pruebas visuales reales de juego y FPS en Windows/Linux pendientes.

## v0.9.8 — Pulido del personaje a pie
- Rehecha la figura de Gael sin extremidades superpuestas.
- Brazos y piernas articulados por pivotes con zancada distinta al correr.
- Nuevo control de regresión de animación; conducción y cámara sin cambios.

## v0.10.0 — Fase 7.2 · Retratos y presentación cinematográfica de conversaciones
- Retratos estilizados diferenciados para Manel, Clara y Núria, sin dependencias ni activos remotos.
- Nueva cabecera visual de conversación, rótulos por estado narrativo y animación de entrada opcional.
- Accesibilidad: `prefers-reduced-motion` suprime las transiciones.
- Tres pruebas nuevas de presentación; audit completo 274/274; física y controles conservados.
- Pendiente validar visualmente en navegador real; los PNJ del entorno siguen siendo estáticos.

## 0.10.2 — Fase 7.4
- Seis interludios narrativos en misiones clave con pausa de simulación, controles accesibles y estilo cinematográfico.
- No cambia conducción ni movimiento a pie.

## v0.10.3 — Fase 7.5 · Actores del desenlace
- Figura contextual del hermano de Gael en el muelle y de Víctor Salvat en la confrontación final.
- Actores articulados sencillos fuera de la malla estática, con animación ambiental y opción de reducción de movimiento.
- Visibilidad vinculada al capítulo, la etapa y la decisión anterior; no altera objetivos, colisiones ni conducción.
- Nuevas pruebas de regresión de presencia y accesibilidad; inspección visual de WebGL pendiente.

## v0.10.4 — Fase 7.6 · Auditoría de escenas y personajes
- Corrección de transición: la apertura de una escena narrativa interrumpe inmediatamente las actualizaciones físicas del fotograma y elimina tiempo acumulado.
- Cierre de escenas más robusto con restauración de foco condicionada a presencia en DOM.
- Auditoría narrativa adicional: puntos de interludio, apariciones según elección y estados de misión.
- 288/288 pruebas automáticas y 6/6 modelos GLB; jugabilidad visual completa pendiente.

## v0.10.5 — Fase 8.1 · Conducción de precisión
- La misión 03 incluye un control discreto de velocidad en Eixample (15–45 km/h durante 3 s en una zona de 55 m).
- Nuevo tipo de objetivo `precision-drive`, con reinicio al salir de zona, velocidad o vehículo.
- Indicador de progreso compatible con HUD existente; física del coche y movimiento a pie intactos.
- 4 pruebas nuevas y actualización de regresiones de campaña: auditoría 292/292, 6 GLB válidos.
- Validación real de WebGL/jugabilidad pendiente.

## v0.10.8 — Fase 8.4 · Presentación de objetivos
- Nuevas indicaciones de objetivo con descripción contextual y cierre manual.
- Transiciones que nombran el siguiente objetivo, sin alterar las reglas ni la economía.
- Pruebas unitarias de indicaciones y auditoría integral: 301/301.
- Validación visual y jugable real todavía pendiente.

## v0.10.9 — Fase 8.5: Resultados de misión
- Resumen de misión con evaluación S/A/B, tiempo disponible, estado del vehículo e impactos.
- Registro visible de la elección narrativa en misiones con bifurcación.
- Resultados de derrota sin evaluación positiva.
- Módulo de presentación independiente `src/mission-report.js` y 4 pruebas nuevas.
- No se alteran física, controles, persistencia ni pagos.

## v0.11.0 — Fase 8.6 · Auditoría transversal de jugabilidad
- Corregida incoherencia de resultados cuando la policía detenía al protagonista: título y resumen ahora comparten causa de derrota.
- Regresión de captura, contacto perdido, tiempo agotado y victoria; 306/306 tests.
- Conservados sin cambios controles a pie, físicas de conducción y economía.
- QA y guía de pruebas manuales en `QA_FASE_8_6.md`; revisión WebGL real pendiente.

## v0.11.1 — Fase 9.1 · Estabilidad del bucle de ejecución
- Guardián de errores para el bucle de animación: el primer fallo detiene nuevos fotogramas y presenta un diagnóstico sin generar cascadas.
- La pérdida de WebGL y los fallos de arranque comparten un único mecanismo de parada.
- Audio y controles quedan desactivados tras un error fatal; recarga necesaria para restablecer WebGL.
- Cuatro pruebas nuevas; 310/310 pruebas automatizadas y seis GLB validados. Validación real pendiente.

## v0.11.3 — Fase 9.3 · Auditoría de campaña y elecciones finales
- Corregida pérdida de decisión narrativa entre misiones 14 y 15 cuando el almacenamiento del navegador falla: respaldo de sesión en memoria.
- La elección en memoria prevalece al avanzar a la misión 15; al volver al menú se elimina el respaldo temporal.
- Tres nuevas pruebas de regresión para ambos finales, guardado bloqueado y misiones incompletas.
- Auditoría total: 317/317 pruebas; 6/6 modelos GLB; auditoría estática correcta.
- Sigue pendiente jugar la campaña entera y validar rendimiento/visual en navegadores reales.

## v0.11.4 — Fase 9.4 · Compatibilidad de lanzadores y móvil
- Nuevas acciones táctiles de exploración: HABLAR, PISTA y DIARIO, ocultas fuera de Barcelona.
- Ajustes CSS para las acciones táctiles en pantallas estrechas, conservando pedales y botón de coche.
- Cuatro pruebas nuevas de compatibilidad estática: auditoría global 321/321.
- Sintaxis Python y Bash comprobada; funcionamiento real en Windows/Linux/iOS/Android pendiente.

## v0.12.2 — Fase 10.6 · Aceptación de juego basada en evidencias
- Puerta `npm run acceptance:play` con 12 criterios que **no se autocompletan** con las pruebas técnicas.
- Plantilla de registro pendiente y cuatro pruebas automatizadas del validador de evidencia.
- Candidato técnico todavía ALPHA hasta validar en sesiones reales Windows/Linux/móvil, campaña completa, finales y GitHub Pages.
- Ningún cambio en conducción, controles, misiones o guardados.

## 0.12.7 — Fase 11.3
- Elementos decorativos de ladera: diez muros de contención, cuatro tramos de escaleras y ocho señales urbanas.
- Selección del lado libre junto a los cruces teniendo en cuenta toda la red vial.
- Dos pruebas nuevas de geometría y distancia; controles y físicas sin cambios.

## 0.12.8 — Fase 11.4 · Atmósfera y vida urbana
- Seis rincones de El Carmel con bancos, jardineras y tablones vecinales.
- Seis rincones comerciales de Gràcia con persianas, mesas y luminarias.
- Dieciocho acentos de ventanas cálidas en fachadas de Gràcia, reconocidos por el shader nocturno existente.
- Distancia a toda la red de calles validada para evitar invasión de la calzada.
- Presupuesto geométrico explícito actualizado tras la ampliación; queda por medir rendimiento real.
- Sin cambios en físicas, controles, colisiones, misiones o persistencia.

## 0.13.2 — Fase 11.8
- Materiales y ventanas con relieve y cristal cálido/oscuro en El Carmel y Gràcia.
- Dos pruebas automatizadas de geometría y paletas.
- Física y controles sin modificaciones.

## v0.13.8 — Fase 11.14: articulación de codos y rodillas
- Gael dispone de antebrazos y pantorrillas independientes.
- Flexión en las fases de avance y recuperación, con mayor amplitud al correr.
- Cinco nuevas pruebas de rig y transición; ajustadas tres aserciones antiguas al nuevo rig.
- Conducción y controles intactos.

## v0.14.0 — Fase 11.16 · Gael GLB modular
- Se exportan seis piezas articuladas de Gael a GLB 2.0 local (`assets/models/gael/`).
- El motor carga las seis piezas en conjunto y conserva el modelo procedural si falla cualquier recurso.
- Se mantiene la animación procedural por articulaciones: el importador NO admite `skins` ni `animations` de glTF; no es una animación esquelética nativa.
- Pruebas de fidelidad de vértices, colores y exportación reproducible. Conducción y controles sin cambios.

## v0.14.4 — Fase 11.20 · Mirador escénico del Carmel
- Nuevo conjunto escénico original con terrazas, pabellón, farolas y jardineras en una zona exterior de la ladera.
- Geometría urbana de 367.341 a 369.114 vértices (+0,48 %).
- Dos pruebas nuevas; 394/394 pruebas automatizadas superadas.
- Sin cambios en conducción, controles, colisiones o campaña. Validación visual pendiente.

## v0.14.6 — Fase 11.22 · Coherencia visual a nivel de calle
- Remaster focalizado de 12 portales en el Eixample y 7 fachadas industriales en el puerto.
- Relieve y detalles de metal y piedra pegados a edificios preexistentes; sin cambios de física ni colisiones.
- Pruebas nuevas de geometría y preservación de la red vial; aceptación visual real pendiente.
## v0.14.7 — Correcciones de campaña auditadas

- `R`/Reiniciar vuelve a activar una misión o un encargo recién creado mientras el juego sigue en marcha; conservar pausa, exploración y carreras.
- Nuevo guardado versionado del capítulo desbloqueado al completar una misión. `Continuar` retoma ese capítulo después de recargar; `Nueva campaña` reinicia solo la historia y sus decisiones.
- Datos de campaña dañados se descartan de forma segura; el guardado bloqueado comunica que el avance solo durará la sesión actual.
- Corregidos la versión visible del HUD y el recuento del staging en README; el ZIP final omite `_site/` generado.
- Tests del ciclo de reinicio, reanudación y guardado. La aceptación jugable, FPS y ambos finales siguen pendientes de una sesión en navegador real.


## v0.15.0 — Fase 11.23 · Fachadas piloto de El Carmel

- Primera pasada focalizada en ocho viviendas de ladera: ventanas en relieve, contraventanas, balcones ligeros, zócalos, canalones y siluetas de azotea.
- Tres rótulos comerciales ficticios —BAR, TALLER y QUEVIURES— con marquesinas de época y geometría integrada, sin logos de marcas reales.
- El conjunto se limita a fachadas ya existentes; la red vial, el ancho de calzada, los puntos de misión y la salida urbana permanecen sin cambios.
- Geometría de ciudad: 382.173 → 399.165 vértices (+4,45 %). Se conserva el límite automatizado de 400.000; la medición real de FPS sigue pendiente.
- Añadida prueba de regresión para la red urbana, la salida y el presupuesto geométrico.
- La validación visual de la escena 3D requiere un navegador con WebGL operativo; esta pasada no se presenta como verificada visualmente.
## v0.28.0 — El Carmel habitado

- Se añaden prendas de tres colores a dos tendederos más de las viviendas existentes del Carmel.
- El Archivo de Barcelona muestra las pistas como fichas de papel envejecido, con jerarquía tipográfica de expediente.
- No se modifican la geometría de calles, las colisiones, la conducción ni el guardado.
## v0.29.0 — Calles habitadas

- Más paseos peatonales validados sobre las aceras existentes, repartidos por los corredores urbanos.
- El tráfico ambiental urbano usa los doce vehículos permitidos por el sistema; los circuitos mantienen nueve vehículos.
- Escaparates y toldos compactos en fachadas de Gràcia y Guinardó.
- Se conserva la red de calles y aceras; malla urbana: 384.996 vértices, bajo el límite de 385.000.
## v0.30.0 — Rótulos legibles desde la calle

- La tipografía de las fachadas invierte el orden de dibujo cuando la superficie se observa desde su lado opuesto, manteniendo el orden normal de lectura.
- Los rótulos existentes conservan sus paneles opacos y reciben el ajuste direccional en los letreros de Carmel.
