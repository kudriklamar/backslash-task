# Graph Query API

A RESTful API for querying microservice architecture graphs with flexible filtering capabilities.

## Table of Contents

- [Quick Start](#quick-start)
- [API Endpoints](#api-endpoints)
- [Architecture](#architecture)
- [Design Decisions](#design-decisions)
- [Adding New Filters](#adding-new-filters)
- [Adding New Data Sources](#adding-new-data-sources)

---

## Quick Start

### Prerequisites

- Node.js >= 18.0.0
- npm

### Installation

```bash
npm install
```

### Configuration

Copy the example environment file and adjust if needed:

```bash
cp .env.example .env
```

Environment variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `DATA_SOURCE_TYPE` | Data source type | `json-file` |
| `DATA_SOURCE_FILE` | Path to JSON graph file | `./data/graph.json` |

### Running

Development mode (with auto-reload):

```bash
npm run dev
```

Production mode:

```bash
npm run build
npm start
```

---

## API Endpoints

### `GET /api/routes`

Query routes (paths) in the graph with optional filters.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `filters` | string | Comma-separated filter names |

**Example:**

```bash
# Get all routes
curl http://localhost:3000/api/routes

# Get routes that start from public service AND end at RDS
curl "http://localhost:3000/api/routes?filters=startsWithPublic,endsWithSink"

# Get routes with vulnerabilities
curl "http://localhost:3000/api/routes?filters=hasVulnerability"
```

**Response:**

```json
{
  "nodes": [...],
  "edges": [...],
  "routes": [
    {
      "id": "route-frontend->admin-basic-info-service->...",
      "path": ["frontend", "admin-basic-info-service", "..."]
    }
  ],
  "meta": {
    "totalNodes": 10,
    "totalEdges": 15,
    "totalRoutes": 5,
    "filtersApplied": ["startsWithPublic", "endsWithSink"]
  }
}
```

**Error Response:**

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid filters provided",
    "details": {
      "invalidFilters": ["badFilter"],
      "availableFilters": ["startsWithPublic", "endsWithSink", "hasVulnerability"]
    }
  }
}
```

### `GET /api/filters`

List all available filters.

**Response:**

```json
{
  "filters": [
    { "name": "startsWithPublic", "description": "Routes that start from a publicly exposed service" },
    { "name": "endsWithSink", "description": "Routes that end at a sink node (RDS)" },
    { "name": "hasVulnerability", "description": "Routes that pass through at least one node with vulnerabilities" }
  ],
  "usage": {
    "description": "Use filter names in the /api/routes endpoint",
    "example": "/api/routes?filters=startsWithPublic,endsWithSink"
  }
}
```

### `GET /api/graph`

Returns the complete graph (all nodes and edges).

**Response:**

```json
{
  "nodes": [...],
  "edges": [...],
  "meta": {
    "totalNodes": 44,
    "totalEdges": 80
  }
}
```

---

## Architecture

```
src/
├── config/           # Application configuration
├── errors/           # Custom error classes
├── middleware/       # Express middleware (error handler)
├── models/           # Data models (Node, Edge, Graph, Route)
├── repositories/     # Data access layer (abstraction + implementations)
├── services/         # Business logic (route finding, graph operations)
├── filters/          # Extensible filter system
├── controllers/      # HTTP request handlers
├── app.ts            # Express application setup
└── index.ts          # Entry point
```

### Layer Responsibilities

| Layer | Responsibility |
|-------|----------------|
| **Controllers** | HTTP handling, request validation, response formatting |
| **Services** | Business logic, algorithms (DFS), caching |
| **Repositories** | Data access abstraction |
| **Filters** | Route filtering logic |
| **Models** | Data structures and validation (Zod schemas) |
| **Errors** | Custom error classes with structured responses |
| **Middleware** | Cross-cutting concerns (error handling, logging) |

---

## Design Decisions

### 1. Why DFS (Depth-First Search)?

**Problem:** Find all possible paths (routes) in a directed graph.

**Why DFS over BFS:**

| Aspect | DFS | BFS |
|--------|-----|-----|
| **Goal** | Find ALL paths | Find SHORTEST path |
| **Memory** | O(V) - only current path | O(V) - entire level |
| **Natural fit** | Builds complete path naturally | Requires path reconstruction |
| **Backtracking** | Built-in | Requires additional logic |

DFS is the natural choice because:

1. **We need ALL paths**, not just the shortest one. A security analyst wants to see every possible attack vector from a public endpoint to a database.

2. **Path construction is straightforward** — DFS naturally builds the path as it explores, making it easy to record complete routes.

3. **Backtracking is built-in** — when DFS reaches a dead end or cycle, it naturally backtracks and explores other branches.

**Algorithm complexity:**
- Time: O(V + E) per starting node, where V = vertices, E = edges
- Space: O(V) for the recursion stack and visited set

**Cycle detection:** The algorithm tracks visited nodes in the current path. If a node is already in the path, it's skipped to prevent infinite loops.

### 2. Why Repository Pattern?

The Repository pattern abstracts the data source, allowing:

1. **Easy testing** — mock the repository in unit tests
2. **Flexibility** — switch data sources without changing business logic
3. **Single Responsibility** — data access logic is isolated

**Current implementation:** `JsonFileRepository` loads data from a static JSON file.

**Future possibilities:** Add `PostgresRepository`, `ApiRepository`, etc. by implementing the same interface.

### 3. Why Strategy Pattern for Filters?

Filters implement a common interface:

```typescript
interface RouteFilter {
  name: string;
  description: string;
  apply(route: Route, graph: Graph): boolean;
}
```

Benefits:

1. **Open/Closed Principle** — add new filters without modifying existing code
2. **Testability** — each filter is independently testable
3. **Discoverability** — filters self-describe via `name` and `description`
4. **Composability** — filters combine naturally with AND logic

### 4. Why Return Subgraph Instead of Just Routes?

The API returns `{ nodes, edges, routes }` instead of just routes because:

1. **Client-side rendering** — visualization libraries (D3.js, Cytoscape) need nodes and edges
2. **Reduced client work** — client doesn't need to extract unique nodes/edges from routes
3. **Consistency** — the response is a self-contained subgraph

### 5. Why Zod for Validation?

- **Runtime validation** — validates JSON data at runtime, not just compile time
- **Type inference** — generates TypeScript types from schemas automatically
- **Detailed errors** — provides helpful error messages for invalid data

### 6. Caching Strategy

Routes are cached in memory when using `json-file` data source:

- **First request:** Computes all routes via DFS, stores in memory
- **Subsequent requests:** Returns cached routes, applies filters
- **Why only for json-file:** Static files don't change at runtime, so caching is safe

This reduces complexity from O(V × (V + E)) to O(1) for route retrieval.

### 7. Error Handling

Centralized error handling with custom error classes:

- `AppError` — base class with code, message, status, details
- `ValidationError` — 400 Bad Request
- `NotFoundError` — 404 Not Found
- `DataSourceError` — 500 Internal Server Error

All errors return structured JSON:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": { ... }
  }
}
```

### 8. Assumptions Made

1. **Graph fits in memory** — the current implementation loads the entire graph into memory. For very large graphs, streaming or pagination would be needed.

2. **Routes are paths, not cycles** — a route is a sequence of nodes where no node repeats. Cycles are detected and avoided.

3. **Sink nodes are RDS only** — based on the requirement, only `rds` kind nodes are considered sinks (data destinations).

4. **Filters combine with AND** — when multiple filters are specified, ALL must pass. This is the most common use case for security analysis.

---

## Adding New Filters

1. Create a new file in `src/filters/`:

```typescript
// src/filters/my-custom.filter.ts
import { RouteFilter } from './filter.interface';
import { Route } from '../models/route.model';
import { Graph } from '../models/graph.model';

export class MyCustomFilter implements RouteFilter {
  readonly name = 'myCustomFilter';
  readonly description = 'Description of what this filter does';
  
  apply(route: Route, graph: Graph): boolean {
    // Your filter logic here
    return true;
  }
}
```

2. Register in `src/filters/filter.registry.ts`:

```typescript
import { MyCustomFilter } from './my-custom.filter';

// In registerDefaults():
this.register(new MyCustomFilter());
```

3. Use it:

```bash
curl "http://localhost:3000/api/routes?filters=myCustomFilter"
```

---

## Adding New Data Sources

1. Implement the `GraphRepository` interface:

```typescript
// src/repositories/postgres.repository.ts
import { GraphRepository } from './graph-repository.interface';

export class PostgresRepository implements GraphRepository {
  async getGraph(): Promise<Graph> {
    // Load from PostgreSQL
  }
  
  async getNodes(): Promise<Node[]> {
    // Query nodes table
  }
  
  // ... implement other methods
}
```

2. Add to `RepositoryFactory`:

```typescript
// src/repositories/repository.factory.ts
const creators: Record<DataSourceType, () => GraphRepository> = {
  'json-file': () => new JsonFileRepository(config.filePath),
  'postgres': () => new PostgresRepository(config.connectionString),
};
```

3. Update config schema in `src/config/config.ts`:

```typescript
const DataSourceTypeSchema = z.enum(['json-file', 'postgres']);
```

4. Set environment variable:

```bash
DATA_SOURCE_TYPE=postgres
DATABASE_URL=postgresql://...
```

**Note:** Caching is automatically disabled for non-json-file data sources, as the data may change at runtime.
