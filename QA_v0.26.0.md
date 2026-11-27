# QA · CHASE 404 v0.26.0 ALPHA

## Alcance

- Rótulos sobre el taller y el garaje ya existentes del Carmel.
- Fachadas cerámicas y toldos en tres locales de Gràcia; portales en cuatro manzanas del Eixample; perfiles de cubierta en tres naves del puerto.
- Geometría decorativa de la malla urbana. No se han modificado las calles, las físicas ni el cálculo de colisiones.

## Comprobaciones locales

- `npm run audit`: 444/444 pruebas, 6/6 modelos GLB, auditoría estática, puerta de versión y preparación de Pages correctas.
- `buildCity()`: 377.160 vértices, bajo el presupuesto existente de 400.000.
- `CITY_BUILDING_COLLIDERS`: 127; los constructores que generan colisionadores permanecen intactos.

## Pendiente antes de versión final

Revisión visual en navegador con WebGL y GPU real, partida completa con ambos finales, controles en móvil y mando físico, escucha del audio y rendimiento en sesiones prolongadas. La puerta automática no sustituye [la aceptación manual](ACEPTACION_MANUAL.md).
