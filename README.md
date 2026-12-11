# studioworks

Hilo Studio published services, pricing, projects, case studies, lab and blog. studioworks is a local forwarding client for the hosted MCP service at hilostudiolab.com: it answers `tools/list` on your own machine from the captured tool definitions and forwards every call to the service, returning the answers exactly as they come back.

## The tools

- **`hilo_studio_overview`** — Who Hilo Studio is: what it does, where it is, languages, how it works, awards and how to contact it.
- **`hilo_list_services`** — All services Hilo Studio offers, with a short summary, starting price and URL.
- **`hilo_get_service`** — Full detail of one service: what it is, how it is done, price, related case studies and FAQ. Required: `slug`.
- **`hilo_get_pricing`** — Hilo Studio's packages with starting prices (EUR, VAT not included), what each includes and typical timeline, plus the starting price for custom work.
- **`hilo_list_projects`** — Portfolio of Hilo Studio: each project with sector, type, services involved, live URL and case-study URL.
- **`hilo_get_case_study`** — Full case study of one project: the challenge, the idea, how it was built (stack, 3D models) and key facts. Required: `slug`.
- **`hilo_list_lab_experiments`** — Hilo Studio's Lab: experiments the studio builds to push interactive 3D (WebGL, shaders, AR, interactive courses…), each with a live demo you can open.
- **`hilo_get_lab_experiment`** — Full write-up of one Lab experiment: what it is, how to use the demo and what it explores. Required: `slug`.
- **`hilo_list_blog_posts`** — Articles from Hilo Studio's blog (3D web costs, WebGL, configurators, AR, interactive training…), newest first.
- **`hilo_get_blog_post`** — Full text of one blog article, with its FAQ. Required: `slug`.
- **`hilo_find_relevant_work`** — Given a description of what the user needs (e.g. Required: `need`.
- **`hilo_recommend`** — Hilo Studio's guided contact, in the chat: the same three one-tap questions the website asks (goal, what's holding them back, timing).

## Install and run

As an MCP server via npm:

```bash
npx -y @reneturcios/studioworks mcp
```

MCP client configuration:

```json
{
  "mcpServers": {
    "studioworks": {
      "command": "npx",
      "args": ["-y", "@reneturcios/studioworks", "mcp"]
    }
  }
}
```

As a container:

```bash
docker run -i ghcr.io/cloudcorprecords/studioworks
docker run --rm ghcr.io/cloudcorprecords/studioworks hilo_studio_overview '<json-args>'
```

## CLI

One binary serves both the command line and the MCP server. Each tool is a subcommand taking a single JSON string with that tool's arguments:

```bash
studioworks hilo_studio_overview '{}'
studioworks hilo_list_services '{}'
studioworks --version
```

Exit codes: `0` when the forwarded call succeeds, `1` when the upstream result is an error, and `2` for usage problems such as an unknown subcommand or a malformed JSON argument.

## Configuration

- `UPSTREAM_BASE_URL` — Overrides the upstream endpoint. The default is the pinned hosted endpoint, `https://hilostudiolab.com/mcp`. (The override variable is a reconstruction added by this rebuild.)

The upstream registry record declares no headers on its remote, so studioworks sends no authentication header of any kind — the calls are keyless.

Upstream failures — a JSON-RPC error from the service, a non-2xx response, an unreadable body, or a request that fails outright — are reported to the caller as an error result whose text starts with `studioworks error:`.

## How forwarding works

The first forwarded call opens a session: an `initialize` request (protocol version `2025-03-26`), followed by a `notifications/initialized` notification, then the `tools/call` itself. If the service answers the initialize request with an `Mcp-Session-Id` header, that value is carried on every later request, and the open session is reused for the rest of the process. Replies are accepted either as plain JSON or as server-sent events. Successful results pass through verbatim, including any `isError` flag and any extra fields the service includes. The kept captured surface is 12 tools.

## Development

```bash
npm install
npm run build   # tsc -> dist/ (dist/cli.js is the bin)
npm test        # tsx --test test/*.test.ts — stubbed upstream, no network
npm run dev     # run the CLI from source
```

The test suite checks the served tool list against the captured fixture, exercises the session handshake and its reuse, asserts that no `Authorization` header is sent under any environment, and verifies that arguments go upstream untouched and results come back untouched.

## License

MIT — see `LICENSE`. Copyright (c) 2026 Rene Turcios.
