# devagent-playground

API REST en Node.js + Express siguiendo el **patrón de adaptadores** (Ports & Adapters / Hexagonal Architecture).

## 🧱 Estructura

```
src/
├── domain/                # Núcleo: entidades y puertos (contratos)
│   └── ports/
│       └── PingPort.js
├── application/           # Casos de uso (orquestan el dominio)
│   └── usecases/
│       └── PingUseCase.js
├── adapters/
│   ├── inbound/           # Entradas al sistema (HTTP, CLI, etc.)
│   │   └── http/
│   │       ├── controllers/
│   │       ├── routes/
│   │       └── middlewares/
│   └── outbound/          # Salidas del sistema (BD, APIs externas, ...)
│       └── InMemoryPingAdapter.js
└── config/
    └── container.js       # Composition Root: inyección de dependencias
```

### Reglas de dependencia

- `domain` no depende de nada.
- `application` depende **sólo** de `domain` (de los puertos, no de implementaciones).
- `adapters` dependen de `application` y `domain`.
- `config` conoce todo y cablea las piezas.

Esto permite cambiar la BD, el framework HTTP o cualquier integración sin tocar la lógica de negocio.

## 🚀 Cómo ejecutar

```bash
npm install
npm start
```

Por defecto escucha en `http://localhost:3000`.

## 🔌 Endpoints

### `GET /api/ping`

Endpoint de prueba.

**Respuesta `200 OK`:**

```json
{
  "message": "pong",
  "timestamp": "2025-01-01T00:00:00.000Z"
}
```

Ejemplo:

```bash
curl http://localhost:3000/api/ping
```

## ➕ Cómo añadir un nuevo endpoint

1. Define el **puerto** en `src/domain/ports/`.
2. Crea el **caso de uso** en `src/application/usecases/` que dependa del puerto.
3. Implementa el **adaptador outbound** en `src/adapters/outbound/`.
4. Crea el **controlador** y las **rutas** en `src/adapters/inbound/http/`.
5. Cablea todo en `src/config/container.js`.
