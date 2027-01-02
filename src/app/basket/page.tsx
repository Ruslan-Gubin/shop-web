import type { Metadata } from "next";
import { cookies } from "next/headers";
import { CONFIG_APP } from "@/shared/config/config";
import { ErrorList } from "@/views/error-list/ErrorList";
import { CarouselProducts } from "@/widgets/carousel-products/CarouselProducts";
import { fetchBasketData, revalidateBasketAction } from "./action";
import { BasketWrapper } from "./components/BasketWrapper";

export const metadata: Metadata = {
  title: "Корзина — Raduga",
  description:
    "Товары в корзине, количество, стоимость и оформление заказа в интернет‑магазине Raduga.",
  alternates: {
    canonical: "/basket",
  },
};

export const instant = false;

export default async function BasketPage() {
  const cookieStore = await cookies();
  const basketItems = cookieStore.get("basket_items");
  const basketIds = basketItems?.value ? Object.keys(JSON.parse(basketItems.value)).join(",") : "";
  const recentItems = cookieStore.get("recent_items");
  const recentIds = recentItems?.value ? recentItems.value.replace("[", "").replace("]", "") : "";
  const favoritesItems = cookieStore.get("favorites_items");
  const favoriteIds = favoritesItems?.value
    ? Object.keys(JSON.parse(favoritesItems.value)).join(",")
    : "";

  const [
    basketProductsData,
    cartDiscountsData,
    promotionsData,
    recentData,
    buyTogetherData,
    recommendedData,
    userData,
  ] = await fetchBasketData(basketIds, recentIds, favoriteIds);

  const basketProducts = (basketProductsData.status === "success" && basketProductsData.data) || [];
  const cartDiscounts = (cartDiscountsData.status === "success" && cartDiscountsData.data) || [];
  const promotions = (promotionsData.status === "success" && promotionsData.data) || [];
  const recent = (recentData.status === "success" && recentData.data) || [];
  const buyTogether = (buyTogetherData.status === "success" && buyTogetherData.data) || [];
  const recommended = (recommendedData.status === "success" && recommendedData.data) || [];
  const user = userData.data;

  return (
    <section className="page-wrapper">
      <ErrorList
        errorsList={[
          basketProductsData,
          cartDiscountsData,
          promotionsData,
          recentData,
          buyTogetherData,
          recommendedData,
        ]}
      />
      <BasketWrapper
        revalidateBasketAction={revalidateBasketAction}
        promotions={promotions}
        cartDiscounts={cartDiscounts}
        basketProducts={basketProducts}
        isRegister={user !== null}
      />

      <section className="carousel-list">
        {recent.length > 0 && (
          <CarouselProducts
            backendUrl={CONFIG_APP.BACKEND_URL}
            headerLink={recent.length > 6 ? { text: "Смотреть все", href: "/recent" } : undefined}
            products={recent}
            title="Вы недавно смотрели"
            revalidateBasketAction={revalidateBasketAction}
          />
        )}

        {basketProducts.length > 0 && buyTogether.length > 0 && (
          <CarouselProducts
            backendUrl={CONFIG_APP.BACKEND_URL}
            revalidateBasketAction={revalidateBasketAction}
            products={buyTogether}
            title="С этими товарами покупают"
          />
        )}

        {basketProducts.length === 0 && recommended.length > 0 && (
          <CarouselProducts
            backendUrl={CONFIG_APP.BACKEND_URL}
            revalidateBasketAction={revalidateBasketAction}
            products={recommended}
            title="Подобрали для вас"
          />
        )}
      </section>
    </section>
  );
}
