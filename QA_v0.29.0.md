# QA · CHASE 404 v0.29.0 ALPHA

## Cambios

- Más paseos peatonales sobre aceras existentes; se omiten candidatos que cruzan calzada o edificios y peatones lejanos.
- Tráfico urbano elevado a doce coches, máximo admitido por el generador y distribuido por la red de calles existente.
- Escaparates y toldos compactos en fachadas de Gràcia y Guinardó.
- Calzadas, aceras y colisiones conservan geometría y perfiles.

## Comprobaciones

- `npm run audit` valida pruebas, geometría, navegación, superficies, assets y puertas de Pages.
- La malla se mantiene en 384.996 vértices, bajo el límite de 385.000.
- La aceptación manual de campaña completa, controles físicos y rendimiento real sigue pendiente.
