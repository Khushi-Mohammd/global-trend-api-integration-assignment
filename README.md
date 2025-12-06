# Global Trend — API Integration Assignment (Recruiter Guide)

This project implements the Global Trend API Integration assignment using Node.js, Express, and Axios.
It integrates two external REST APIs, caches responses in memory and on disk, and exposes filtered REST endpoints built for evaluation.

## Table of Contents

- [Purpose](#purpose)
- [Quick summary](#quick-summary)
- [Features](#features)
- [Folder structure](#folder-structure)
- [Setup and run instructions](#setup-and-run-instructions)
- [Environment variables](#environment-variables)
- [Endpoints used (what to test)](#endpoints-used-what-to-test)
- [Filters implemented](#filters-implemented)
- [Assumptions & important notes](#assumptions--important-notes)
- [Recruiter quick checklist](#recruiter-quick-checklist)
- [Troubleshooting](#troubleshooting)
- [How this meets Global Trend assignment requirements](#how-this-meets-global-trend-assignment-requirements)
- [License](#license)

## Purpose

- Simple Express.js API built as the Global Trend assignment.
- Demonstrates: external API integration, concurrent fetches, in-memory + disk cache, filtering, and small REST surface.

## Quick summary

- Tech: Node.js (ESM), Express, Axios
- Node required: 18+
- Default port: `3000` (configurable via .env)
- Cache file: `cache.json` (project root)

## Features

- Fetches data from two external **REST APIs** (`posts` & `users`)
- In-memory + disk caching (`cache.json`)
- Axios-based API client with **timeout** and **error handling**
- Filterable endpoints with query parameters (`userId`, `search`)
- Joined data: `/api/posts/:id` returns author details
- Clean Express.js router structure
- Centralized **error handling** middleware
- Configurable via environment variables

## Folder structure

```bash
project-root/
├── cache.json
├── package.json
├── README.md
├── src/
│   ├── apiClient.js
│   ├── cache.js
│   ├── postsRouter.js
│   ├── server.js
│   └── usersRouter.js
└── tests/
    └── checkEndpoints.js
```

## Setup and run instructions

1. Clone the repository and `cd` into project root.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure (optional): copy/update `.env` (defaults included).
4. Start server:
   ```bash
   npm start
   ```
5. Populate cache (required before querying if empty):
   ```bash
   curl -X POST http://localhost:3000/api/refresh
   ```

## Environment variables

- `POSTS_URL` — posts API (default: `https://jsonplaceholder.typicode.com/posts`)
- `USERS_URL` — users API (default: `https://jsonplaceholder.typicode.com/users`)
- `PORT` — server port (default: `3000`)
- `REQUEST_TIMEOUT_MS` — axios timeout in ms (default: `5000`)

## Endpoints used (what to test)

### Health & Refresh Endpoints

1. `GET /health`

- Purpose: basic health + cache timestamp
- Example request:
  ```bash
  curl http://localhost:3000/health
  ```
- Example response:
  ```json
  { "status": "ok", "lastUpdated": "2025-12-04T11:40:30.000Z" } // lastUpdated null if never refreshed
  ```

2. `POST /api/refresh`

- Purpose: fetch posts & users from external APIs and persist to `cache.json`
- Example request:
  ```bash
  curl -X POST http://localhost:3000/api/refresh
  ```
- Example response:
  ```json
  {
    "message": "Cache refreshed successfully",
    "postsCount": 100,
    "usersCount": 10
  }
  ```

### Posts Endpoints

1. `GET /api/posts`

- Purpose: return cached posts
- Query params:
  - `userId` (optional) — numeric; filter by author id
  - `search` (optional) — case-insensitive; searches title and body
- Example request:
  ```bash
  curl "http://localhost:3000/api/posts?userId=1&search=qui"
  ```
- Response shape:
  ```json
  {
    "count": 12,
    "items": [
      /* post objects */
    ]
  }
  ```

2. `GET /api/posts/:id`

- Purpose: return single post and its author (from cache)
- Example:
  ```bash
  curl http://localhost:3000/api/posts/1
  ```
- Response shape:
  ```json
  { "post": { ... }, "author": { ... } } // author can be null
  ```

### User Endpoints

1. `GET /api/users`

- Purpose: return cached users
- Example:
  ```bash
  curl http://localhost:3000/api/users
  ```
- Response shape:
  ```json
  {
    "count": 10,
    "items": [
      /* user objects */
    ]
  }
  ```

2. `GET /api/users/:id`

- Purpose: return user and their posts
- Example:
  ```bash
  curl http://localhost:3000/api/users/1
  ```
- Response shape:
  ```json
  { "user": { ... }, "posts": [ /* posts by this user */ ] }
  ```

## Filters implemented

- `userId`: numeric filter applied to `/api/posts` (exact match on `post.userId`).
- `search`: case-insensitive substring match applied to `post.title` and `post.body`.
- Both filters can be combined: `?userId=1&search=term`

## Assumptions & important notes

- `POST /api/refresh` must be called at least once after start if `cache.json` is missing/empty.
- After refresh the API serves from local cache (`cache.json` + in-memory).
- If cache is empty endpoints return `503` with message: `"Cache is empty. Please refresh first."`
- External APIs are configurable via `.env`; default points to `JSONPlaceholder` (stable mock data).
- Increase `REQUEST_TIMEOUT_MS` if external APIs are slow.
- Tests: run `npm run test:endpoints` (calls endpoints and exits non-zero on failure).

## Recruiter quick checklist

- `npm install` && `npm start` — server starts.
- `POST /api/refresh` — returns counts and creates `cache.json`.
- `GET` endpoints return documented shapes and filters work.
- Optional: `npm run test:endpoints` to verify automatically.

## Troubleshooting

- `503`: run `POST /api/refresh`
- Route not found: check path prefix (`/api/posts` or `/api/users`)
- Server not starting: ensure `Node 18+` and `run npm install`

## How this meets Global Trend assignment requirements

✔ Uses a public `REST API` (`JSONPlaceholder`)  
✔ Fetches data from two endpoints (`posts` & `users`)  
✔ Caches data in memory + local file  
✔ Provides list + filtering options  
✔ Provides detailed single-item view  
✔ Includes full error handling (**network**, **timeout**, **invalid ID**)  
✔ Contains clear README with **steps**, **endpoints**, and **assumptions**

## License

- Provided as an assignment/example. Use and adapt as required.
