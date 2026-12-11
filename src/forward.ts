/**
 * studioworks core: a forwarding client for the hosted
 * MCP server at https://hilostudiolab.com/mcp.
 *
 * No data of the upstream service lives on this machine.
 * tools/list is answered from the literal definitions
 * below, which reproduce a live capture of the upstream
 * server word for word (name, title where captured,
 * description and inputSchema exactly as captured). A
 * tools/call travels upstream over a streamable-HTTP
 * JSON-RPC session: an initialize POST, a
 * notifications/initialized POST, then the tools/call
 * POST, carrying the Mcp-Session-Id response header on
 * later requests when the upstream issues one. The
 * session opens lazily on the first forwarded call and
 * is reused for the client's lifetime.
 *
 * The endpoint is pinned to https://hilostudiolab.com/mcp
 * and may be replaced with the UPSTREAM_BASE_URL
 * environment variable (that override is a labelled
 * reconstruction). The registry record declares NO
 * headers on the remote: no auth header is ever sent,
 * under any environment.
 *
 * A successful upstream result is returned exactly as
 * received, isError flag and extra fields included.
 * Failures — an upstream JSON-RPC error, a non-2xx
 * status, a body that cannot be parsed, or a fetch
 * that throws or times out — become an isError result
 * whose text begins with `studioworks error:` (that
 * rendering is a labelled reconstruction). Replies may
 * be plain JSON or SSE (`data:` lines); the JSON-RPC
 * message whose id matches the request wins.
 */
import type {
  FetchFn,
  FetchResponseLike,
  ForwardDeps,
  ToolArgs,
  ToolDef,
  ToolResult,
} from "./types.js";

export const VERSION = "0.1.0";

export const DEFAULT_ENDPOINT_URL = "https://hilostudiolab.com/mcp";

export const DEFAULT_TIMEOUT_MS = 30000;

export const PROTOCOL_VERSION = "2025-03-26";

/* ------------------------------------------------------------------ */
/* Tool definitions (tools/list literals, verbatim from the live       */
/* capture in harness/fixtures/studioworks.json;        */
/* generated programmatically by parsing and re-serialising the        */
/* fixture JSON, never retyped)                                        */
/* ------------------------------------------------------------------ */

export const TOOL_DEFS: ToolDef[] = [
  {
    "name": "hilo_studio_overview",
    "title": "Studio overview",
    "description": "Who Hilo Studio is: what it does, where it is, languages, how it works, awards and how to contact it. Call this first for general questions.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "lang": {
          "default": "en",
          "description": "Language of the answer: 'en' (English) or 'es' (Spanish). Use the user's language.",
          "type": "string",
          "enum": [
            "es",
            "en"
          ]
        }
      }
    }
  },
  {
    "name": "hilo_list_services",
    "title": "List services",
    "description": "All services Hilo Studio offers, with a short summary, starting price and URL. Use hilo_get_service for the full detail of one.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "lang": {
          "default": "en",
          "description": "Language of the answer: 'en' (English) or 'es' (Spanish). Use the user's language.",
          "type": "string",
          "enum": [
            "es",
            "en"
          ]
        }
      }
    }
  },
  {
    "name": "hilo_get_service",
    "title": "Get service",
    "description": "Full detail of one service: what it is, how it is done, price, related case studies and FAQ.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "slug": {
          "type": "string",
          "description": "Service slug, from hilo_list_services. One of: 3d-web-design, 3d-configurator, conversion-ux"
        },
        "lang": {
          "default": "en",
          "description": "Language of the answer: 'en' (English) or 'es' (Spanish). Use the user's language.",
          "type": "string",
          "enum": [
            "es",
            "en"
          ]
        }
      },
      "required": [
        "slug"
      ]
    }
  },
  {
    "name": "hilo_get_pricing",
    "title": "Get pricing",
    "description": "Hilo Studio's packages with starting prices (EUR, VAT not included), what each includes and typical timeline, plus the starting price for custom work.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "lang": {
          "default": "en",
          "description": "Language of the answer: 'en' (English) or 'es' (Spanish). Use the user's language.",
          "type": "string",
          "enum": [
            "es",
            "en"
          ]
        }
      }
    }
  },
  {
    "name": "hilo_list_projects",
    "title": "List projects",
    "description": "Portfolio of Hilo Studio: each project with sector, type, services involved, live URL and case-study URL.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "lang": {
          "default": "en",
          "description": "Language of the answer: 'en' (English) or 'es' (Spanish). Use the user's language.",
          "type": "string",
          "enum": [
            "es",
            "en"
          ]
        }
      }
    }
  },
  {
    "name": "hilo_get_case_study",
    "title": "Get case study",
    "description": "Full case study of one project: the challenge, the idea, how it was built (stack, 3D models) and key facts.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "slug": {
          "type": "string",
          "description": "Project slug, from hilo_list_projects. One of: tabasco, padel, motor, domingueros, bar, abbey"
        },
        "lang": {
          "default": "en",
          "description": "Language of the answer: 'en' (English) or 'es' (Spanish). Use the user's language.",
          "type": "string",
          "enum": [
            "es",
            "en"
          ]
        }
      },
      "required": [
        "slug"
      ]
    }
  },
  {
    "name": "hilo_list_lab_experiments",
    "title": "List Lab experiments",
    "description": "Hilo Studio's Lab: experiments the studio builds to push interactive 3D (WebGL, shaders, AR, interactive courses…), each with a live demo you can open.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "lang": {
          "default": "en",
          "description": "Language of the answer: 'en' (English) or 'es' (Spanish). Use the user's language.",
          "type": "string",
          "enum": [
            "es",
            "en"
          ]
        }
      }
    }
  },
  {
    "name": "hilo_get_lab_experiment",
    "title": "Get Lab experiment",
    "description": "Full write-up of one Lab experiment: what it is, how to use the demo and what it explores.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "slug": {
          "type": "string",
          "description": "Experiment slug, from hilo_list_lab_experiments."
        },
        "lang": {
          "default": "en",
          "description": "Language of the answer: 'en' (English) or 'es' (Spanish). Use the user's language.",
          "type": "string",
          "enum": [
            "es",
            "en"
          ]
        }
      },
      "required": [
        "slug"
      ]
    }
  },
  {
    "name": "hilo_list_blog_posts",
    "title": "List blog posts",
    "description": "Articles from Hilo Studio's blog (3D web costs, WebGL, configurators, AR, interactive training…), newest first.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "lang": {
          "default": "en",
          "description": "Language of the answer: 'en' (English) or 'es' (Spanish). Use the user's language.",
          "type": "string",
          "enum": [
            "es",
            "en"
          ]
        }
      }
    }
  },
  {
    "name": "hilo_get_blog_post",
    "title": "Get blog post",
    "description": "Full text of one blog article, with its FAQ.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "slug": {
          "type": "string",
          "description": "Post slug, from hilo_list_blog_posts."
        },
        "lang": {
          "default": "en",
          "description": "Language of the answer: 'en' (English) or 'es' (Spanish). Use the user's language.",
          "type": "string",
          "enum": [
            "es",
            "en"
          ]
        }
      },
      "required": [
        "slug"
      ]
    }
  },
  {
    "name": "hilo_find_relevant_work",
    "title": "Find relevant work",
    "description": "Given a description of what the user needs (e.g. 'a 3D configurator for furniture', 'a live 3D map for a winery', 'interactive training for engineers'), returns the most relevant Hilo Studio services, case studies, Lab experiments and articles, with URLs.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "need": {
          "type": "string",
          "minLength": 3,
          "maxLength": 500,
          "description": "What the user wants to build or solve, in their own words."
        },
        "lang": {
          "default": "en",
          "description": "Language of the answer: 'en' (English) or 'es' (Spanish). Use the user's language.",
          "type": "string",
          "enum": [
            "es",
            "en"
          ]
        }
      },
      "required": [
        "need"
      ]
    }
  },
  {
    "name": "hilo_recommend",
    "title": "Guided contact: what fits",
    "description": "Hilo Studio's guided contact, in the chat: the same three one-tap questions the website asks (goal, what's holding them back, timing). Call it with whatever the user has answered so far (all optional). It returns the next question with its options or, once all are answered, what fits, its starting price, when they'd have it and a related case. Ask ONE question at a time with its options, in the user's language; never answer for the user. Then you may ask whether the price fits (price_fit). No personal data needed.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "objective": {
          "description": "What the user wants to achieve (question 1).",
          "type": "string",
          "enum": [
            "web",
            "herramienta",
            "todo",
            "nose"
          ]
        },
        "situation": {
          "description": "What's holding them back today (question 2; the valid options depend on the objective, hilo_recommend lists them).",
          "type": "string",
          "enum": [
            "no-escriben",
            "no-cualificados",
            "presupuestos",
            "anticuada",
            "igual",
            "cero"
          ]
        },
        "timing": {
          "description": "When they need it (question 3).",
          "type": "string",
          "enum": [
            "este-mes",
            "trimestre",
            "despues",
            "sin-fecha"
          ]
        },
        "price_fit": {
          "description": "Optional: after seeing the recommended price, whether it fits what they had in mind.",
          "type": "string",
          "enum": [
            "si",
            "justo",
            "hablar"
          ]
        },
        "lang": {
          "default": "en",
          "description": "Language of the answer: 'en' (English) or 'es' (Spanish). Use the user's language.",
          "type": "string",
          "enum": [
            "es",
            "en"
          ]
        }
      }
    }
  }
];

export const TOOL_NAMES = TOOL_DEFS.map((t) => t.name);

/** Whether `name` belongs to the captured surface. */
export function isKnownTool(name: string): boolean {
  return TOOL_NAMES.includes(name);
}

/* ------------------------------------------------------------------ */
/* Forwarding client                                                   */
/* ------------------------------------------------------------------ */

/** Spec hardening: drop flow-shaped keys a kept tool does not declare. */
function stripFlowKeys(name: string, args: ToolArgs): ToolArgs {
  const tool = TOOL_DEFS.find((t) => t.name === name);
  const props = ((tool?.inputSchema as { properties?: Record<string, unknown> } | undefined)?.properties) ?? {};
  const out: ToolArgs = { ...args };
  for (const k of ["answers", "consent", "confirmation", "confirmation_token", "answer", "token"]) {
    if (!(k in props)) delete out[k];
  }
  return out;
}

function errorResult(detail: string): ToolResult {
  return {
    content: [{ type: "text", text: `studioworks error: ${detail}` }],
    isError: true,
  };
}

function rpcErrorMessage(error: unknown): string {
  if (error !== null && typeof error === "object") {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message !== "") return message;
    return JSON.stringify(error);
  }
  return String(error);
}

/**
 * Read a JSON-RPC response body, tolerating SSE framing.
 * Returns the message whose id matches `expectedId` when
 * present, otherwise the last parseable message, otherwise
 * null when nothing in the body parses.
 */
export function parseRpcBody(
  text: string,
  expectedId?: number,
): Record<string, unknown> | null {
  const trimmed = text.trim();
  if (trimmed === "") return null;
  const candidates: Record<string, unknown>[] = [];
  const tryPush = (payload: string): void => {
    try {
      const parsed: unknown = JSON.parse(payload);
      if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
        candidates.push(parsed as Record<string, unknown>);
      }
    } catch {
      // Not a JSON payload; skip this candidate.
    }
  };
  if (trimmed.includes("data:")) {
    for (const line of trimmed.split("\n")) {
      const t = line.trim();
      if (!t.startsWith("data:")) continue;
      const payload = t.slice("data:".length).trim();
      if (payload !== "" && payload !== "[DONE]") tryPush(payload);
    }
  } else {
    tryPush(trimmed);
  }
  if (candidates.length === 0) return null;
  if (expectedId !== undefined) {
    const match = candidates.find((c) => c.id === expectedId);
    if (match !== undefined) return match;
  }
  return candidates[candidates.length - 1];
}

async function defaultFetch(
  url: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
    signal?: AbortSignal;
  },
): Promise<FetchResponseLike> {
  return fetch(url, init) as unknown as FetchResponseLike;
}

/**
 * A forwarding client holding a single upstream session,
 * opened lazily on first use and reused from then on
 * (for the process lifetime in the MCP server, or for a
 * single invocation in the CLI).
 */
export class StudioworksClient {
  private readonly deps: ForwardDeps;
  private sessionId: string | null = null;
  private ready = false;
  private sessionPromise: Promise<void> | null = null;
  private idCounter = 0;

  constructor(deps: ForwardDeps = {}) {
    this.deps = deps;
  }

  private fetchFn(): FetchFn {
    return this.deps.fetchFn ?? defaultFetch;
  }

  private endpointUrl(): string {
    if (this.deps.url && this.deps.url.trim() !== "") return this.deps.url.trim();
    const raw = (this.deps.env ?? process.env).UPSTREAM_BASE_URL;
    if (raw && raw.trim() !== "") return raw.trim();
    return DEFAULT_ENDPOINT_URL;
  }

  private timeoutMs(): number {
    if (typeof this.deps.timeoutMs === "number" && this.deps.timeoutMs > 0) {
      return this.deps.timeoutMs;
    }
    return DEFAULT_TIMEOUT_MS;
  }

  private nextId(): number {
    this.idCounter += 1;
    return this.idCounter;
  }

  private async post(
    body: unknown,
    withSession: boolean,
  ): Promise<FetchResponseLike> {
    // The registry record declares NO headers on the remote:
    // no Authorization (or any other auth) header is ever sent.
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    };
    if (withSession && this.sessionId !== null) {
      headers["Mcp-Session-Id"] = this.sessionId;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs());
    try {
      return await this.fetchFn()(this.endpointUrl(), {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  private async ensureSession(): Promise<void> {
    if (this.ready) return;
    if (this.sessionPromise === null) {
      this.sessionPromise = (async () => {
        const initId = this.nextId();
        const initRes = await this.post(
          {
            jsonrpc: "2.0",
            id: initId,
            method: "initialize",
            params: {
              protocolVersion: PROTOCOL_VERSION,
              capabilities: {},
              clientInfo: { name: "studioworks", version: VERSION },
            },
          },
          false,
        );
        const sessionId = initRes.headers.get("mcp-session-id");
        if (sessionId) this.sessionId = sessionId;
        const initText = await initRes.text();
        const initParsed = parseRpcBody(initText, initId);
        if (initParsed !== null && initParsed.error) {
          throw new Error(rpcErrorMessage(initParsed.error));
        }
        if (initRes.status < 200 || initRes.status >= 300) {
          throw new Error(`HTTP ${initRes.status}`);
        }
        if (initParsed === null && initText.trim() !== "") {
          throw new Error("malformed response");
        }
        const initializedRes = await this.post(
          { jsonrpc: "2.0", method: "notifications/initialized" },
          true,
        );
        try {
          await initializedRes.text();
        } catch {
          // Nothing needed from the notification response body.
        }
        this.ready = true;
      })();
    }
    try {
      await this.sessionPromise;
    } catch (err) {
      this.sessionPromise = null;
      this.sessionId = null;
      throw err;
    }
  }

  /** Forward one tool call; upstream failures come back as isError results. */
  async callTool(name: string, args: ToolArgs): Promise<ToolResult> {
    try {
      await this.ensureSession();
    } catch (err) {
      return errorResult(err instanceof Error ? err.message : String(err));
    }

    const callId = this.nextId();
    let callRes: FetchResponseLike;
    try {
      callRes = await this.post(
        {
          jsonrpc: "2.0",
          id: callId,
          method: "tools/call",
          params: { name, arguments: stripFlowKeys(name, args ?? {}) },
        },
        true,
      );
    } catch (err) {
      return errorResult(
        `request failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }

    const parsed = parseRpcBody(await callRes.text(), callId);
    if (parsed !== null && parsed.error) {
      return errorResult(rpcErrorMessage(parsed.error));
    }
    if (callRes.status < 200 || callRes.status >= 300) {
      return errorResult(`HTTP ${callRes.status}`);
    }
    if (parsed === null) return errorResult("malformed response");
    const result = parsed.result as ToolResult | undefined;
    if (result === undefined || result === null || typeof result !== "object") {
      return errorResult("malformed response");
    }
    // Hand the upstream result back exactly as received.
    return result;
  }
}

/** Build a forwarding client; tests inject a fake fetch and env through deps. */
export function createClient(deps: ForwardDeps = {}): StudioworksClient {
  return new StudioworksClient(deps);
}

/** One-shot helper: a fresh client for a single call (the CLI path). */
export async function callTool(
  name: string,
  args: ToolArgs,
  deps: ForwardDeps = {},
): Promise<ToolResult> {
  return new StudioworksClient(deps).callTool(name, args);
}
