.PHONY: test test-api test-web lint verify

test: test-api test-web

test-api:
	cd api && ./mvnw -B -q verify

test-web:
	cd web && npm test -- --no-watch

lint:
	cd web && npm run lint

verify: lint test
	cd web && npm run build
