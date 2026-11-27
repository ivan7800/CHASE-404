# QA · CHASE 404 v0.27.0 ALPHA

## Cambios

- Cubiertas variadas en casas existentes del Carmel, sin cambiar las parcelas ni las rutas.
- Profundidad de bruma dependiente de la altura de cámara en el shader WebGL 1.
- Ambientes procedurales modulados y filtrados por distrito, sin descargas ni reproducción automática.

## Verificación

- La malla urbana contiene 384.240 vértices, por debajo del límite más estricto de 385.000 usado por el repositorio.
- La arquitectura adicional no participa en la generación de colisionadores ni modifica controles, misiones o guardados.
- La puerta automática se ejecuta con `npm run audit` y en el flujo Static QA de GitHub.

## Pendiente

Revisión visual y auditiva real en equipos con WebGL, móvil y mando físico; campaña completa con ambas rutas y rendimiento en sesiones largas. Consulta [la aceptación manual](ACEPTACION_MANUAL.md).
