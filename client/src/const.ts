import { OAUTH_STATE_COOKIE, encodeOAuthState } from "@shared/const";
import { t } from "@/lib/i18n";

export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

// Start the Manus OAuth login. Call this from an event handler or effect at the
// moment you want to navigate, e.g. `onClick={() => startLogin()}`.
//
// It has SIDE EFFECTS — it mints a one-time nonce, writes the __Host- state
// cookie, and navigates immediately — so the cookie nonce always matches the
// `state` it sends. Do NOT call it during render (no `href={startLogin()}` /
// `loginUrl={...}`): each call overwrites the cookie, so a stray render-phase
// call would desync it from an in-flight login and the callback would reject
// it. It returns void by design, so there is no URL to stash across renders.
//
// Without `provider` the platform sign-in page lists the enabled providers.
// From the app's own buttons pass the provider. google, microsoft and github go
// through the app's server straight to that provider, with no platform page in
// between; manus opens the platform page for Manus sign-in. A failed or
// cancelled sign-in returns to `/?login_error=<reason>`: access_denied,
// provider_disabled, server_error or open_in_new_tab.
//
// The reason a sign-in just failed with, from the URL it returned to. While it
// is set, App shows it and nothing restarts the sign-in on its own.
// open_in_new_tab holds only inside a frame: the tab opened from the Preview
// keeps the reason in its URL, and there the sign-in works.
export const loginError = () => {
  const reason = new URLSearchParams(window.location.search).get("login_error");
  return reason === "open_in_new_tab" && window.self === window.top
    ? null
    : reason;
};

const LOGIN_ERROR_MESSAGES: Record<string, string> = {
  access_denied: "أُلغي تسجيل الدخول.",
  provider_disabled: "طريقة تسجيل الدخول هذه غير متاحة في هذا الموقع.",
  server_error: "تعذر تسجيل الدخول. حاول مرة أخرى.",
  open_in_new_tab:
    "لا يمكن تسجيل الدخول داخل هذه المعاينة. افتح المعاينة في علامة تبويب جديدة وسجّل الدخول هناك.",
};

// What to tell the visitor about that reason, or null when no sign-in failed.
// Use it wherever the application shows the failure itself.
export const loginErrorMessage = () => {
  const reason = loginError();
  return reason
    ? t(
        LOGIN_ERROR_MESSAGES[
          Object.hasOwn(LOGIN_ERROR_MESSAGES, reason) ? reason : "server_error"
        ]
      )
    : null;
};

// Google, Microsoft and GitHub refuse to show their sign-in page inside a
// frame, which is what the embedded Preview is, and a tab opened from that
// frame cannot reach the Preview either. So in a frame these sign-ins do not
// start: the page returns with open_in_new_tab, which asks for a new tab.
const createOAuthNonce = (): string => {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
};

const isAllowedPortalUrl = (url: URL): boolean =>
  url.protocol === "https:" ||
  (url.protocol === "http:" && /^(localhost|127\.0\.0\.1)$/.test(url.hostname));

export const hasOAuthPortalConfig = (): boolean => {
  const oauthPortalUrl = window.__MANUS_CONFIG__?.oauthPortalUrl?.trim();
  const appId = window.__MANUS_CONFIG__?.projectId?.trim();
  return Boolean(oauthPortalUrl && appId);
};

// Re-fetch only the whitelisted public runtime values when config.js failed to
// load or was served empty from a static build artifact.
export const ensurePublicLoginConfig = async (): Promise<boolean> => {
  if (hasOAuthPortalConfig()) return true;
  try {
    const response = await fetch("/api/platform/config", {
      cache: "no-store",
      credentials: "same-origin",
    });
    if (!response.ok) return false;
    const raw = (await response.json()) as Record<string, unknown> | null;
    if (!raw || typeof raw !== "object") return false;
    const nextConfig = {
      projectId: typeof raw.projectId === "string" ? raw.projectId.trim() : "",
      oauthPortalUrl:
        typeof raw.oauthPortalUrl === "string"
          ? raw.oauthPortalUrl.trim().replace(/\/+$/, "")
          : "",
      apiUrl: typeof raw.apiUrl === "string" ? raw.apiUrl.trim() : "",
      apiBrowserKey:
        typeof raw.apiBrowserKey === "string" ? raw.apiBrowserKey.trim() : "",
    };
    if (!nextConfig.projectId || !nextConfig.oauthPortalUrl) return false;
    window.__MANUS_CONFIG__ = nextConfig;
    return true;
  } catch {
    return false;
  }
};

export const LOGIN_NOT_CONFIGURED_KEY = "تسجيل دخول Manus غير مهيأ";

export const startLogin = (
  provider?: "manus" | "google" | "microsoft" | "github"
) => {
  if (
    provider === "google" ||
    provider === "microsoft" ||
    provider === "github"
  ) {
    window.location.href =
      window.self === window.top
        ? `/api/oauth/start?provider=${provider}`
        : "/?login_error=open_in_new_tab";
    return;
  }
  const oauthPortalUrl = (window.__MANUS_CONFIG__?.oauthPortalUrl ?? "")
    .trim()
    .replace(/\/+$/, "");
  const appId = (window.__MANUS_CONFIG__?.projectId ?? "").trim();
  if (!oauthPortalUrl || !appId)
    throw new Error(t(LOGIN_NOT_CONFIGURED_KEY));
  const url = new URL(`${oauthPortalUrl}/app-auth`);
  if (!isAllowedPortalUrl(url))
    throw new Error(t(LOGIN_NOT_CONFIGURED_KEY));

  const redirectUri = `${window.location.origin}/api/oauth/callback`;
  const nonce = createOAuthNonce();
  const state = encodeOAuthState({ redirectUri, nonce });

  url.searchParams.set("appId", appId);
  url.searchParams.set("redirectUri", redirectUri);
  url.searchParams.set("state", state);
  url.searchParams.set("responseType", "code");
  if (provider) url.searchParams.set("provider", provider);

  document.cookie = `${OAUTH_STATE_COOKIE}=${nonce}; Path=/; Max-Age=1800; SameSite=None; Secure`;
  window.location.href = url.toString();
};
