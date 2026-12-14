# Arquitectura

Monorepo con dos aplicaciones independientes que se comunican por HTTP/JSON (ver [0001 · Monorepo y stack](decisiones/0001-monorepo-y-stack.md)).

```
api/   backend Spring Boot, arquitectura hexagonal
web/   SPA Angular que consume la API
docs/  documentación y decisiones
```

## api: hexagonal

```
com.linkly.domain/          modelos (ShortUrl, ClickEvent…), códec Base62, permutación de secuencias, excepciones y puertos
com.linkly.application/     servicios de casos de uso (acortar, redirigir, consultar estadísticas) y DTO
com.linkly.infrastructure/  adaptadores: controladores REST, JPA/JDBC, caché, publicación asíncrona de clics, enriquecimiento, métricas y configuración
```

Regla de dependencias: `infrastructure → application → domain`; `domain` solo usa la librería estándar. `HexagonalBoundariesTest` (ArchUnit) hace fallar la suite si se rompe.

Decisiones de diseño:

- **Códigos cortos sin enumeración:** cada código sale de una secuencia atómica de PostgreSQL, permutada con un multiplicador modular sobre un primo de 32 bits y codificada en Base62. Los códigos son únicos y no revelan cuántos enlaces existen. La secuencia del código es distinta de la clave primaria.
- **Redirección rápida:** la búsqueda por código se cachea con Caffeine (10 000 entradas, 5 minutos). La prueba de carga con k6 da un p95 de 29 ms con 50 usuarios virtuales ([api/load-tests](../api/load-tests/README.md)).
- **Clics asíncronos:** la redirección publica el clic y responde enseguida. Un listener en hilos virtuales lo enriquece (navegador, sistema operativo y dispositivo con Yauaa; país pendiente: `NoOpGeoLocator`) y lo persiste.
- **Estadísticas:** consultas JDBC agregadas por periodo y los valores más frecuentes, ejecutadas en paralelo con hilos virtuales.
- **Protección:** limitación de peticiones con Bucket4j en la creación de enlaces, alias reservados (`api`, `actuator`…) y rechazo de URLs que apuntan a Linkly.

## web: por funcionalidades

```
src/app/core/      configuración, modelos, servicios (API, tema) y utilidades
src/app/features/  acortar, mis enlaces (guardados en localStorage) y estadísticas
src/app/shared/    componentes base del sistema "Voltaje" (Button, Card, InputField, SelectField)
```

Componentes standalone con Signals y la detección de cambios OnPush (la predeterminada desde Angular 22, que obliga a notificar los cambios de estado con signals), sin NgRx ni Angular Material. `HttpClient` usa `fetch`, el backend predeterminado. La URL de la API se fija en tiempo de compilación (`src/environments`).

## Convenciones propias

- Código en inglés; textos de la interfaz y documentación en español.
- Pruebas junto al código en `web/` (`*.spec.ts`); en `api/`, espejo de paquetes en `src/test/java`.
- Las pruebas de integración de `api/` levantan su propio PostgreSQL con Testcontainers.
- En `api/`, la hora actual sale siempre del `java.time.Clock` inyectado (`ClockConfig`), nunca de `Instant.now()` sin reloj; las pruebas usan `Clock.fixed`. `Clock` hace de puerto del reloj: es una abstracción estándar y sustituible, así que no se crea un puerto propio (YAGNI).
- En `web/`, las pruebas sustituyen el reloj del navegador con `vi.setSystemTime` en lugar de inyectarlo, que es la vía estándar con Vitest.
