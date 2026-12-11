# Changelog

## 0.1.0 (2026-12-10)

- First release: a forwarding client for the hosted com.hilostudiolab/studio MCP server (v1.0.0). All captured tools are answered locally for tools/list, and every tools/call is forwarded upstream over a streamable-HTTP JSON-RPC session (initialize, notifications/initialized, tools/call, honouring the Mcp-Session-Id header when the upstream issues one).
- Tools: `hilo_studio_overview`, `hilo_list_services`, `hilo_get_service`, `hilo_get_pricing`, `hilo_list_projects`, `hilo_get_case_study`, `hilo_list_lab_experiments`, `hilo_get_lab_experiment`, `hilo_list_blog_posts`, `hilo_get_blog_post`, `hilo_find_relevant_work`, `hilo_recommend` — the kept captured surface, 12 tools.
- Upstream results pass through verbatim, including the isError flag; upstream failures surface as `studioworks error:` text results.
- One bin serves the CLI (one subcommand per tool, plus `--version`) and the stdio MCP server (`mcp` subcommand). The registry record declares no headers on the remote, so no auth header is ever sent.
