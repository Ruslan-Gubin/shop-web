import { type NextRequest, NextResponse } from "next/server";
import z from "zod";
import { CONFIG_APP } from "./shared/config/config";

const REFRESH_AFTER_SECONDS = 55 * 60; // 55 минут
const REFRESH_TIMEOUT_MS = 3000;

const PROTECTED_PREFIXES = ["/checkout"] as const;

const isProtectedPath = (pathname: string) =>
  PROTECTED_PREFIXES.some((base) => pathname === base || pathname.startsWith(`${base}/`));

const clearTokens = (request: NextRequest, response: NextResponse) => {
  request.cookies.delete(CONFIG_APP.ACCESS_TOKEN_COOKIE);
  response.cookies.delete(CONFIG_APP.ACCESS_TOKEN_COOKIE);
  request.cookies.delete(CONFIG_APP.REFRESH_TOKEN_COOKIE);
  response.cookies.delete(CONFIG_APP.REFRESH_TOKEN_COOKIE);
  request.cookies.delete("TOKEN_UPDATE_AT");
  response.cookies.delete("TOKEN_UPDATE_AT");
};

const writeTokens = (
  request: NextRequest,
  response: NextResponse,
  tokens: { token: string; refresh: string },
) => {
  request.cookies.set(CONFIG_APP.ACCESS_TOKEN_COOKIE, tokens.token);
  response.cookies.set({
    path: "/",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    name: CONFIG_APP.ACCESS_TOKEN_COOKIE,
    value: tokens.token,
  });

  request.cookies.set(CONFIG_APP.REFRESH_TOKEN_COOKIE, tokens.refresh);
  response.cookies.set({
    path: "/",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    name: CONFIG_APP.REFRESH_TOKEN_COOKIE,
    value: tokens.refresh,
  });

  const updateAt = String(Math.floor(Date.now() / 1000));

  request.cookies.set("TOKEN_UPDATE_AT", updateAt);
  response.cookies.set({
    path: "/",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    name: "TOKEN_UPDATE_AT",
    value: updateAt,
  });
};

const RefreshResponseSchema = z.object({
  status: z.literal("success"),
  data: z.object({
    token: z.string().min(1),
    refresh: z.string().min(1),
  }),
});

const refreshTokensRequest = async (refresh: string) => {
  const url = new URL(`${CONFIG_APP.BACKEND_URL}auth/refresh-token`);

  return fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${refresh}`,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(REFRESH_TIMEOUT_MS),
  })
    .then((response) => {
      if (!response.ok) {
        throw response.status;
      }

      return response.json();
    })
    .then((json: unknown) => {
      const parsed = RefreshResponseSchema.safeParse(json);

      if (!parsed.success) {
        throw new Error("Invalid refresh token response");
      }

      return parsed.data.data;
    });
};

const redirectToSignIn = (request: NextRequest) =>
  NextResponse.redirect(new URL("/sign-in", request.url));

export async function proxy(request: NextRequest) {
  const isProtected = isProtectedPath(request.nextUrl.pathname);

  const access = request.cookies.get(CONFIG_APP.ACCESS_TOKEN_COOKIE)?.value || "";
  const refresh = request.cookies.get(CONFIG_APP.REFRESH_TOKEN_COOKIE)?.value || "";

  if (!access && !refresh) {
    return isProtected ? redirectToSignIn(request) : NextResponse.next();
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  const updateAtRaw = request.cookies.get("TOKEN_UPDATE_AT")?.value;
  const updateAt = Number(updateAtRaw);
  const hasTokens = access.length > 0 && refresh.length > 0;

  const isFresh =
    hasTokens &&
    Number.isFinite(updateAt) &&
    updateAt > 0 &&
    nowSeconds - updateAt < REFRESH_AFTER_SECONDS;

  if (isFresh) {
    return NextResponse.next();
  }

  if (!hasTokens) {
    const response = isProtected ? redirectToSignIn(request) : NextResponse.next();
    clearTokens(request, response);
    return response;
  }

  return refreshTokensRequest(refresh)
    .then((tokens) => {
      if (
        tokens &&
        typeof tokens.token === "string" &&
        tokens.token.length > 0 &&
        typeof tokens.refresh === "string" &&
        tokens.refresh.length > 0
      ) {
        const response = NextResponse.next();
        writeTokens(request, response, tokens);
        return response;
      } else {
        throw "Не удалось обновить токены";
      }
    })
    .catch(() => {
      const response = isProtected ? redirectToSignIn(request) : NextResponse.next();
      clearTokens(request, response);
      return response;
    });
}

export const config = {
  matcher: [
    {
      source:
        "/((?!_next|favicon|assets|fonts|manifest\\.json|robots\\.txt|sitemap\\.xml|\\.well-known|sign-in|api/auth).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "next-router-segment-prefetch" },
      ],
    },
  ],
};
