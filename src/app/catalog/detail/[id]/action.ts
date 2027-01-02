"use server";
import type { Metadata } from "next";
import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { type CategoryModel, fetchProduct, type ProductModel } from "@/app/action";
import type { CustomMetadata } from "@/app/core/getMetadata";
import { fetchService } from "@/shared/fetch-api";
import { updateTokensInAction } from "@/shared/helpers/updateCookieAction";
import { getValidatePayload } from "@/shared/services/get-form-action-state";
import { setErrorFromServer } from "@/shared/services/set-new-store-error-from-server";
import { createReviewSchema } from "./schema";

export type ReviewModel = {
  id: number;
  create_user_id: number;
  dignities: string; // Достоинства
  disadvantages: string; // Недостатки
  rating: number;
  answer: string;
  comment: string;
  created_at: string;
  update_at: string | null;
  product?: ProductModel;
};

export type QuestionModel = {
  id: number;
  create_user_id: number;
  question: string;
  answer: string;
  created_at: string;
  update_at: string | null;
  product: { id: number };
};

export const fetchProductFullPathCategories = async (product_id: string) => {
  return await fetchService.get<CategoryModel[]>({
    url: `product/full-path-categories/${product_id}`,
    tags: [`ProductCategories_${product_id}`],
    revalidate: 60,
  });
};

export const fetchProductIncrementView = async (product_id: string) => {
  return await fetchService.get<ProductModel>({
    url: `product/increment-view/${product_id}`,
    tags: [`Product_Increment_View_${product_id}`],
    revalidate: 60,
  });
};

export const getMetadataProductDetail = async (req: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> => {
  const params = await req.params;

  const updateMetadata: CustomMetadata = {
    title: `Товар №${params.id || ""} — Интернет‑магазин`,
    description:
      "Интернет‑магазин: характеристики, фото, отзывы, вопросы к товару, цена и наличие товаров.",
    alternates: {
      canonical: `/catalog/detail/${params.id}`,
    },
  };

  if (params.id) {
    await fetchProduct(params.id).then((response) => {
      if (response.status === "success" && response.data) {
        updateMetadata.title = response.data?.seo_title || response.data.name;
        updateMetadata.description = response.data?.seo_description || response.data.description;

        if (response.data?.og_title.length > 0) {
          updateMetadata.og_title = response.data.og_title;
        }

        if (response.data?.og_description.length > 0) {
          updateMetadata.og_description = response.data.og_description;
        }

        if (response.data.photos.length > 0) {
          const firstImg = response.data.photos[0];
          if (firstImg && firstImg.url.length > 0) {
            updateMetadata.image = firstImg.url;
          }
        }
      }
    });
  }

  return updateMetadata;
};

export const createQuestionAction = async (question: string, product_id: string) => {
  const cookieStore = await cookies();
  const headersList = await headers();
  const referer = headersList.get("referer") || "";

  return fetchService
    .post<QuestionModel>({
      url: "product-question/create",
      payload: { question, product_id: Number(product_id) },
    })
    .then((response) => {
      if (response.tokens) {
        updateTokensInAction(cookieStore, response.tokens);
      }

      if (response.status === "success" && referer) {
        revalidatePath(new URL(referer).pathname);
      }

      return response;
    });
};

export type CreateReviewPayload = {
  comment: string;
  dignities: string;
  disadvantages: string;
  rating: number;
  product_id: string;
};

export const createReviewAction = async (payload: CreateReviewPayload) => {
  const { isValid, errors } = getValidatePayload(payload, createReviewSchema);

  if (isValid) {
    const cookieStore = await cookies();
    const headersList = await headers();
    const referer = headersList.get("referer") || "";
    const path = new URL(referer).pathname;

    return fetchService
      .post<ReviewModel>({
        url: "product-review/create",
        payload: { ...payload, product_id: Number(payload.product_id) },
      })
      .then((response) => {
        if (response.tokens) {
          updateTokensInAction(cookieStore, response.tokens);
        }

        if (response.status === "error" && response.errors) {
          setErrorFromServer(response.errors, errors);
        }

        if (response.status === "success" && path) {
          revalidatePath(path);
        }

        return { status: response.status, errors, data: response.data, message: response.message };
      });
  } else {
    return { status: "error", errors, data: null, message: "" };
  }
};

export type EditReviewPayload = {
  comment: string;
  dignities: string;
  disadvantages: string;
  rating: number;
};

export const editReviewAction = async (review_id: number, payload: EditReviewPayload) => {
  const { isValid, errors } = getValidatePayload(payload, createReviewSchema);

  if (isValid) {
    const cookieStore = await cookies();
    const headersList = await headers();
    const referer = headersList.get("referer") || "";
    const path = new URL(referer).pathname;

    return fetchService
      .patch<null>({
        url: `product-review/${review_id}`,
        payload,
      })
      .then((response) => {
        if (response.tokens) {
          updateTokensInAction(cookieStore, response.tokens);
        }

        if (response.status === "error" && response.errors) {
          setErrorFromServer(response.errors, errors);
        }

        if (response.status === "success" && path) {
          revalidatePath(path);
        }

        return { status: response.status, errors, data: response.data, message: response.message };
      });
  } else {
    return { status: "error", errors, data: null, message: "" };
  }
};

export const deleteReviewAction = async (review_id: number) => {
  const cookieStore = await cookies();
  const headersList = await headers();
  const referer = headersList.get("referer") || "";
  const path = new URL(referer).pathname;

  return fetchService
    .delete<null>({
      url: `product-review/${review_id}`,
    })
    .then((response) => {
      if (response.tokens) {
        updateTokensInAction(cookieStore, response.tokens);
      }

      if (response.status === "success" && path) {
        revalidatePath(path);
      }

      return response;
    });
};
