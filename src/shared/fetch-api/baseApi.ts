"use server";
import { cookies } from "next/headers";
import { CONFIG_APP } from "../config/config";
import { fetchConfig, fetchUrl } from "./fetch-config";

interface BaseFetchArgs {
  params?: Record<string, string>;
  url?: string;
  method: string;
  payload?: object;
  isBlob?: boolean;
  tags?: string[];
  revalidate?: false | 0 | number;
  skipAuth?: boolean;
}

export const baseFetch = async (args: BaseFetchArgs) => {
  const { method, url, params, payload, isBlob, tags, revalidate } = args;

  const isLogout = url === "auth/logout";

  const cookieStore = await cookies();

  const token = cookieStore.get(CONFIG_APP.ACCESS_TOKEN_COOKIE)?.value || "";
  const refresh = cookieStore.get(CONFIG_APP.REFRESH_TOKEN_COOKIE)?.value || "";

  const _config = fetchConfig(method, isLogout ? refresh : args.skipAuth ? "" : token, payload);
  const _url = fetchUrl(url, params);

  if (tags && tags?.length > 0) {
    _config.next = {};
    _config.next.tags = tags;
    if (revalidate) {
      _config.next.revalidate = revalidate;
    }
  }

  const response = await fetch(_url, _config);

  if (!response.ok) {
    let message = "";
    const errors: { key: string; message: string }[] = [];

    try {
      const json = await response.json();
      const jsonErrors = json.errors as { key: string; message: string }[];
      for (const errorItem of jsonErrors) {
        errors.push(errorItem);
      }
      message = json.message || json.error || "";
    } catch {}

    return {
      data: null,
      status: "error",
      message,
      errors,
      tokens: null,
    };
  }

  if (isBlob) {
    return await response.blob();
  } else {
    const json = await response.json();

    return { ...json, tokens: null };
  }
};
