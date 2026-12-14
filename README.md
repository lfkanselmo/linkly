# Linkly

Acortador de URLs con analítica de clics: crea enlaces cortos (con alias propio y caducidad opcionales), redirige en milisegundos y muestra estadísticas por periodo, navegador, sistema operativo y país.

| Parte | Stack |
|---|---|
| [`api/`](api/) | Java 25, Spring Boot 4.1, PostgreSQL 18, Flyway, Caffeine, Bucket4j, Yauaa; arquitectura hexagonal verificada con ArchUnit |
| [`web/`](web/) | Angular 22 standalone con Signals, ECharts y un sistema de componentes propio ("Voltaje") |

- Arquitectura y decisiones de diseño: [docs/arquitectura.md](docs/arquitectura.md)
- Desarrollo (requisitos, comandos, cobertura, ramas y entornos): [docs/desarrollo.md](docs/desarrollo.md)
- Decisiones: [docs/decisiones/](docs/decisiones/)

## Inicio rápido

```bash
docker compose -f api/docker/docker-compose.yml up -d   # PostgreSQL en el puerto 5433
cp api/.env.example api/.env
(cd api && ./mvnw spring-boot:run)                       # API en http://localhost:8080
(cd web && npm ci && npm start)                          # Web en http://localhost:4200
```

## API

| Método y ruta | Descripción |
|---|---|
| `POST /api/v1/urls` | Acorta una URL (`originalUrl`, `customCode` y `expiresAt` opcionales); limitado a 30 peticiones por minuto e IP |
| `GET /api/v1/urls/{code}` | Metadatos del enlace |
| `GET /api/v1/urls/{code}/stats?groupBy=` | Estadísticas de clics agrupadas por periodo |
| `GET /{code}` | Redirección (302; 404 si no existe, 410 si caducó) |

Documentación OpenAPI en `http://localhost:8080/swagger-ui.html`.

## Licencia

[MIT](LICENSE)
