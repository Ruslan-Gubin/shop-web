"use server";
import { cookies } from "next/headers";
import { fetchService } from "@/shared/fetch-api";
import { updateTokensInAction } from "@/shared/helpers/updateCookieAction";

export const sendPhoneAction = async (phone: string) => {
  const cookieStore = await cookies();
  const device = cookieStore.get("DEVICE_ID");

  return fetchService
    .post<{ device_id: string; phone: string }>({
      url: "sms/request-otp",
      payload: { phone, device_id: device?.value || null, hash_code: "" },
    })
    .then((response) => {
      if (response.tokens) {
        updateTokensInAction(cookieStore, response.tokens);
      }
      return response;
    });
};

export const canSendSmsAction = async () => {
  return await fetchService.get<boolean | null>({
    url: "sms/can-send-sms",
  });
};

export const sendCodeAction = async (phone: string, code: string) => {
  const cookieStore = await cookies();

  return fetchService
    .post<{ token: string; refresh: string }>({
      url: "auth/verify-otp",
      payload: { phone, code },
    })
    .then((response) => {
      if (
        response.status === "success" &&
        response.data &&
        response.data.refresh &&
        response.data.token
      ) {
        updateTokensInAction(cookieStore, {
          token: response.data.token,
          refresh: response.data.refresh,
        });
      }
      return response;
    });
};

export const loginByPasswordAction = async (phone: string, password: string) => {
  const cookieStore = await cookies();

  return fetchService
    .post<{ token: string; refresh: string }>({
      url: "auth/sign-in-phone",
      payload: { phone, password },
    })
    .then((response) => {
      if (
        response.status === "success" &&
        response.data &&
        response.data.refresh &&
        response.data.token
      ) {
        updateTokensInAction(cookieStore, {
          token: response.data.token,
          refresh: response.data.refresh,
        });
      }

      return response;
    });
};
