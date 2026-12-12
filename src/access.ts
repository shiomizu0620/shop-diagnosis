import { createRemoteJWKSet, jwtVerify } from "jose";
import type { MiddlewareHandler } from "hono";

export type AppEnv = {
  Bindings: Env & {
    DEV_SKIP_ACCESS?: string;
    GOOGLE_MAPS_API_KEY?: string;
    SLACK_WEBHOOK_URL?: string;
  };
  Variables: { userEmail: string };
};

const jwksCache = new Map<string, ReturnType<typeof createRemoteJWKSet>>();

/**
 * Cloudflare Access の JWT（Cf-Access-Jwt-Assertion）を検証する。
 * Access の設定漏れでヘッダなしのリクエストが届いても、ここで拒否する。
 */
export const requireAccess: MiddlewareHandler<AppEnv> = async (c, next) => {
  if (c.env.DEV_SKIP_ACCESS === "1") {
    c.set("userEmail", "dev@localhost");
    return next();
  }
  const teamDomain = c.env.ACCESS_TEAM_DOMAIN;
  const aud = c.env.ACCESS_AUD;
  if (!teamDomain || !aud) return c.text("Access が未設定です", 503);

  const token = c.req.header("Cf-Access-Jwt-Assertion");
  if (!token) return c.text("Forbidden", 403);

  const issuer = `https://${teamDomain}`;
  let jwks = jwksCache.get(issuer);
  if (!jwks) {
    jwks = createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));
    jwksCache.set(issuer, jwks);
  }
  try {
    const { payload } = await jwtVerify(token, jwks, { issuer, audience: aud });
    c.set("userEmail", typeof payload.email === "string" ? payload.email : "");
  } catch {
    return c.text("Forbidden", 403);
  }
  return next();
};
