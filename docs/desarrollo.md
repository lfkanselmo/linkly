# Desarrollo

## Requisitos

- Java 25 (Temurin). Maven no hace falta: se usa el wrapper `api/mvnw`.
- Docker, para PostgreSQL en local y para las pruebas de integración (Testcontainers).
- Node.js 26 LTS y npm.

## Comandos

Desde la raíz del repositorio:

- Comando de pruebas: `make test`
- Comando de lint: `make lint`
- Comando de formato: `make format`
- Comando de verificación: `make verify`

`make test` ejecuta `./mvnw verify` en `api/` (formato con Spotless, compilación con `-Xlint:all,-serial,-classfile -Werror`, pruebas unitarias, de integración y de arquitectura y cobertura con JaCoCo) y Vitest en `web/`. `make verify` añade el lint de `web/` y su compilación de producción. En `api/`, el formato es Palantir Java Format y en `web/`, Prettier (`npm run lint` también lo comprueba); `make format` aplica los dos. Las dos categorías de lint excluidas (`serial` y `classfile`) se justifican en el `pom.xml`.

`web/` ejecuta sus pruebas con `NODE_OPTIONS=--no-experimental-webstorage`: desde Node 25, el `localStorage` propio de Node tapa el de jsdom y queda sin definir.

## Entorno local

| Servicio | Puerto | Notas |
|---|---|---|
| PostgreSQL | 5433 | `api/docker/docker-compose.yml`; 5433 para no chocar con un PostgreSQL nativo |
| API | 8080 | lee `api/.env` (copia de `api/.env.example`) |
| Web | 4200 | apunta a `http://localhost:8080/api/v1` |

Variables de la API (`api/.env.example`): conexión a la base de datos, `LINKLY_BASE_URL`, `CORS_ORIGINS` y los límites de `RATE_LIMIT_*`.

Imágenes Docker: `api/docker/Dockerfile` y `web/docker/Dockerfile` (Nginx; la URL de la API llega con el build arg `API_BASE_URL`).

## Cobertura

- Umbral: 100 % de líneas, ramas, funciones y sentencias en `api/` y `web/`, medido por el comando de pruebas.
- `api/`: JaCoCo (`jacoco:check` en `verify`) exige el 100 % de instrucciones, ramas, líneas y métodos. Exclusión: `LinklyApplication`, solo el arranque de Spring sin lógica.
- `web/`: Vitest con `@vitest/coverage-v8` y `coverageThresholds` al 100 % en `angular.json`. Exclusiones: `src/main.ts` y `src/app/app.config.ts` (arranque y registro de proveedores, sin lógica), `src/environments/**` (configuración) y `src/test-setup.ts` (preparación de las pruebas).

## Ramas y entornos

Gitflow simplificado: `main` (producción), `develop` (desarrollo) y ramas `feature/*`, `fix/*`, `chore/*` y `hotfix/*` integradas con `git merge --no-ff`.

- `main` → **producción**: sin desplegar todavía.
- `develop` → **desarrollo**: sin desplegar todavía.
- CI en GitHub Actions: un flujo por carpeta (`ci-api.yml`, `ci-web.yml`) que solo se ejecuta si cambia su parte.
