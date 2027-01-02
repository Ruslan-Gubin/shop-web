"use server";
import { cookies } from "next/headers";
import z from "zod";
import { CONFIG_APP } from "@/shared/config/config";
import { fetchService } from "@/shared/fetch-api";
import { updateTokensInAction } from "@/shared/helpers/updateCookieAction";
import { createResponseSchema } from "@/shared/types/response";
import type { SearchModel } from "./catalog/action";
import type { QuestionModel, ReviewModel } from "./catalog/detail/[id]/action";
import type { WarehouseModel } from "./checkout/action";

const userSchema = z.object({
  id: z.number().int().positive().min(1),
  email: z.string().email().nullable(),
  name: z.string().min(2).max(50).optional(),
  phone: z.string().min(11).max(11),
  role: z.string(),
  has_password: z.boolean(),
});

export type UserModel = z.infer<typeof userSchema>;

interface Category {
  id: number;
  parent_id: number | null;
  position: number;
  moderated: boolean;
  is_active: boolean;
  created_user_id: number | null;
  name: string;
  description: string;
  product_count: number;
  image: string;
  created_at: string;
  updated_at: string | null;
  children: Category[];
}

const categorySchema = z.lazy(() =>
  z.object({
    id: z.number().int().positive().min(1),
    parent_id: z.number().int().positive().nullable(),
    position: z.number().int().positive(),
    moderated: z.boolean(),
    is_active: z.boolean(),
    created_user_id: z.number().int().min(1).positive().nullable(),
    name: z.string().min(2).max(50),
    description: z.string().max(255),
    product_count: z.number().int(),
    image: z.string(),
    created_at: z.string(),
    updated_at: z.string().nullable(),
    children: z.array(categorySchema).default([]),
  }),
) as z.ZodType<Category>;

export type CategoryModel = z.infer<typeof categorySchema>;

export const fetchCategories = async () => {
  return await fetchService
    .get<CategoryModel[]>({
      url: "category/categories",
      skipAuth: true,
      revalidate: 60,
    })
    .then(async (response) => {
      return createResponseSchema(z.array(categorySchema))
        .safeParseAsync(response)
        .then((res) => {
          if (!res.success) {
            const message =
              `Ошибка категории: ${res.error.issues[0]?.message}` || "Ошибка категории";

            return {
              data: null,
              errors: [],
              message,
              status: "error",
              tokens: null,
            };
          } else {
            return res.data;
          }
        });
    });
};

export type CartDiscountModel = {
  id: number;
  name: string;
  min_sum: number;
  percent: number;
  apply_to: string;
  is_active: boolean;
  created_user_id: number;
  created_at: string;
  updated_at: string | null;
};

export interface PriceTypeModel {
  id: number;
  name: string;
  description: string;
  isPublic: boolean;
  minQuantity: number;
  created_user_id: number;
  created_at: string;
  updated_at: string | null;
}

export type PromotionModel = {
  id: number;
  name: string;
  description: string | null;
  percent: number;
  date_from: string;
  date_to: string;
  is_active: boolean;
  created_user_id: number;
  created_at: string;
  updated_at: string | null;
};

export type SpecificationModel = {
  id: number;
  name: string;
  type: "text" | "color" | "number";
  created_at: string;
  updated_at: string | null;
};

export type ProductSpecificationModel = {
  id: number;
  product_id: number;
  specification_id: number;
  value: string;
  created_at: Date;
  updated_at: Date | null;
  specification: SpecificationModel;
};

export type PhotoModel = {
  created_at: string;
  id: number;
  parent_id: number;
  parent_type: string;
  position: number;
  updated_at: string;
  url: string;
};

export interface ProductModel {
  id: number;
  name: string;
  code: string;
  brand_name: string;
  category_id: number;
  description: string;
  country: string;
  product_type: string;
  equipment: string;
  weight: number;
  height: number;
  length: number;
  width: number;
  purchase_price: number;
  available: number;
  accounting: boolean;
  price_list: { price: number; minQuantity: number }[];
  rating: number;
  review_count: number;
  created_at: string;
  updated_at: string | null;
  photos: PhotoModel[];
  keywords: string;
  og_description: string;
  og_title: string;
  og_type: string;
  seo_description: string;
  seo_title: string;
  slug: string;
}

export const fetchProductsMainPage = async (limit: number, page?: string) => {
  return await fetchService.get<{
    paginationPage: string;
    products: ProductModel[];
    totalCount: number;
  }>({
    url: "product/main-page",
    params: {
      limit: String(limit),
      page: page ? String(page) : "1",
    },
    tags: ["Products"],
  });
};

export const fetchProduct = async (id: string) => {
  return await fetchService.get<ProductModel>({
    url: `product/${id}`,
    tags: [`Product_${id}`],
    revalidate: 60,
  });
};

export const fetchConnect = async () => {
  return await fetchService.get<null>({ url: "connect" });
};

export const logoutAction = async () => {
  const cookieStore = await cookies();

  return fetchService
    .post<null>({
      url: "auth/logout",
    })
    .then((response) => {
      if (response.tokens) {
        updateTokensInAction(cookieStore, response.tokens);
      }
      return { status: response.status, message: response.message };
    })
    .then((response) => {
      if (response.status === "success") {
        cookieStore.delete(CONFIG_APP.ACCESS_TOKEN_COOKIE);
        cookieStore.delete(CONFIG_APP.REFRESH_TOKEN_COOKIE);
        cookieStore.delete("TOKEN_UPDATE_AT");
      }
      return response;
    });
};

export const fetchSuggestionsAction = async (value: string): Promise<SearchModel[] | null> => {
  return fetchService
    .get<SearchModel[]>({
      url: "search",
      params: { text: value, limit: "7" },
      revalidate: 60,
    })
    .then((response) => {
      if (response.tokens) {
        cookies().then((cookieStore) => {
          updateTokensInAction(cookieStore, response.tokens);
        });
      }
      return response.data;
    });
};

export const fetchPopularSearchAction = async (): Promise<SearchModel[] | null> => {
  return fetchService
    .get<SearchModel[]>({
      url: "search/popular",
      params: { limit: "7" },
      skipAuth: true,
      revalidate: 60,
    })
    .then((response) => {
      if (response.tokens) {
        cookies().then((cookieStore) => {
          updateTokensInAction(cookieStore, response.tokens);
        });
      }
      return response.data;
    });
};

export const fetchProductPricesForUser = async (product_id: string) => {
  return await fetchService.get<
    {
      price: number;
      minQuantity: number;
    }[]
  >({
    url: `product-price/for-user/${product_id}`,
    tags: [`ProductPrices_${product_id}`],
    revalidate: 60,
  });
};

export const fetchProductSpecifications = async (product_id: string) => {
  return await fetchService.get<ProductSpecificationModel[]>({
    url: `product-specifications/product/${product_id}`,
    tags: [`ProductSpecifications_${product_id}`],
    revalidate: 60,
  });
};

//TODO тут по вопросом время кеширования остатков товара, может будет правильно обновлять по тегу каждый товар который ушел при оформлении заказа
export const fetchProductStocks = async (product_id: string) => {
  return await fetchService.get<{
    available: number;
    accounting: boolean;
  }>({
    url: `product-stock/product-available/${product_id}`,
    tags: [`ProductStocks_${product_id}`],
    revalidate: 60,
  });
};

export const fetchProductQuestions = async (product_id: string, page: string, limit: string) => {
  return await fetchService.get<{
    questions: QuestionModel[];
    totalCount: number;
    paginationPage: number;
  }>({
    url: `product-question/product/${product_id}`,
    params: { page, limit },
    tags: [`Questions_${product_id}`],
    revalidate: 60,
  });
};

export const fetchProductReviews = async (product_id: string, page: string, limit: string) => {
  return await fetchService.get<{
    reviews: ReviewModel[];
    totalCount: number;
    paginationPage: number;
  }>({
    url: `product-review/product/${product_id}`,
    params: { page, limit },
    tags: [`Reviews_${product_id}`],
    revalidate: 60,
  });
};

export const fetchMyProductReview = async (product_id: string) => {
  return await fetchService.get<ReviewModel | null>({
    url: `product-review/my/${product_id}`,
    tags: [`ReviewMy_${product_id}`],
    revalidate: 60,
  });
};

export const fetchCanReviewProduct = async (product_id: string) => {
  return await fetchService.get<boolean>({
    url: `product/can-review/${product_id}`,
    tags: [`CanReview_${product_id}`],
    revalidate: 60,
  });
};

export const fetchUser = async () => {
  return await fetchService.get<UserModel>({
    url: "users/me",
    tags: ["UserMe"],
    revalidate: 60,
  });
};

export const fetchProductsByIds = async (ids: string) => {
  return await fetchService.get<ProductModel[]>({
    url: "product/by-ids",
    params: { ids },
    tags: [`Recent_${ids}`],
    revalidate: 60,
  });
};

export const fetchRecommendedProducts = async (
  favorite_ids: string,
  cart_ids: string,
  viewed_ids: string,
  limit: string,
) => {
  return await fetchService.get<ProductModel[]>({
    url: "product/recommended",
    params: { favorite_ids, cart_ids, viewed_ids, limit },
    tags: [`Recommended_${favorite_ids}`],
    revalidate: 60,
  });
};

export const fetchBuyTogetherProducts = async (ids: string) => {
  return await fetchService.get<ProductModel[]>({
    url: "product/buy-together",
    params: { ids },
    tags: [`ProductBuyTogether_${ids}`],
    revalidate: 60,
  });
};

export const fetchSimilarProducts = async (product_id: string) => {
  return await fetchService.get<ProductModel[]>({
    url: `product/similar/${product_id}`,
    tags: [`ProductSimilar_${product_id}`],
    revalidate: 60,
  });
};

export const fetchWarehousesPublic = async () =>
  fetchService.get<WarehouseModel[]>({
    url: "warehouses/public",
    tags: ["WarehousesPublic"],
    revalidate: 300,
  });
