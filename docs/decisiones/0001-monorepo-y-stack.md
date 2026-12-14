# 0001 · Monorepo y stack

Fecha: 2026-12-13 · Estado: aceptada

## Contexto

Linkly nació en dos repositorios, `linkly-api` y `linkly-web`, con historial, CI y versiones separados. Es un proyecto de portafolio con un solo desarrollador, y las directrices del workspace piden gitflow, cobertura del 100 %, verificación completa antes de integrar y documentación versionada por proyecto.

## Decisión

- Un único repositorio público, `linkly`, con `api/` y `web/`, una sola versión por producto y un gitflow común.
- Se mantiene el stack: Spring Boot 4.1 con Java 25 y PostgreSQL en `api/`, y Angular en `web/`. El código existente es sólido (hexagonal, verificado con ArchUnit, prueba de carga) y lo que faltaba era proceso, no tecnología.
- Se empieza con historial nuevo: los commits anteriores no seguían el formato de commits del workspace.
- Licencia MIT.

## Consecuencias

- El desarrollo local necesita Java 25, Docker y Node.js; el comando de pruebas ejecuta las dos suites, así que cada commit tarda más (las pruebas de integración levantan PostgreSQL).
- Un cambio que toque la API y la web va en una sola rama y una sola versión.
- Los repositorios `linkly-api` y `linkly-web` se retiran cuando este se publique.
