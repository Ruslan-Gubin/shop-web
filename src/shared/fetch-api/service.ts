import type { ResponseData } from "../types/response";
import { baseFetch } from "./baseApi";

type ChainOptions = {
  url: string;
  params?: Record<string, string>;
  tags?: string[];
  revalidate?: false | 0 | number;
};

export class FetchService {
  public fetchChain<T extends unknown[]>(
    optionsList: ChainOptions[],
  ): Promise<{ [K in keyof T]: ResponseData<T[K]> }> {
    return Promise.all(
      optionsList.map((options) => baseFetch({ ...options, method: "GET" })),
    ) as Promise<{ [K in keyof T]: ResponseData<T[K]> }>;
  }

  public async get<T>(options: {
    url: string;
    params?: Record<string, string>;
    tags?: string[];
    revalidate?: false | 0 | number;
    skipAuth?: boolean;
  }): Promise<ResponseData<T>> {
    return baseFetch({ ...options, method: "GET" });
  }

  public post<T>({
    url,
    payload,
    params,
  }: {
    url: string;
    payload?: object | FormData;
    params?: Record<string, string>;
  }): Promise<ResponseData<T>> {
    return baseFetch({ url, payload, method: "POST", params });
  }

  public patch<T>({
    url,
    payload,
    params,
  }: {
    url: string;
    payload: object;
    params?: Record<string, string>;
  }): Promise<ResponseData<T>> {
    return baseFetch({ url, payload, method: "PATCH", params });
  }

  public put<T>({
    url,
    payload,
    params,
  }: {
    url: string;
    payload: object;
    params?: Record<string, string>;
  }): Promise<ResponseData<T>> {
    return baseFetch({ url, payload, method: "PUT", params });
  }

  public delete<T>({
    url,
    params,
  }: {
    url: string;
    params?: Record<string, string>;
  }): Promise<ResponseData<T>> {
    return baseFetch({ url, method: "DELETE", params });
  }

  public getBlob({ url }: { url: string }) {
    return baseFetch({ method: "GET", url, isBlob: true });
  }

  public graphQl({ query, variables }: { query: string; variables?: object }) {
    return baseFetch({ method: "POST", payload: { query, variables } });
  }
}

export const fetchService = new FetchService();
