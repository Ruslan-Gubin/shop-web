import type { Metadata } from "next";
import { cookies } from "next/headers";
import { CONFIG_APP } from "@/shared/config/config";
import { declOfNum } from "@/shared/helpers/declOfNum";
import { NotContent } from "@/shared/ui/not-content/NotContent";
import { PageHeader } from "@/shared/ui/page-header/PageHeader";
import { ErrorList } from "@/views/error-list/ErrorList";
import { CarouselProducts } from "@/widgets/carousel-products/CarouselProducts";
import { ProductList } from "@/widgets/product/ProductList/ProductList";
import { fetchRecentData } from "./action";

export const metadata: Metadata = {
  title: "Вы недавно смотрели — Raduga",
  description: "История просмотренных товаров в интернет‑магазине Raduga.",
  alternates: {
    canonical: "/recent",
  },
};

export const instant = false;

export default async function RecentPage() {
  const cookieStore = await cookies();
  const recentItems = cookieStore.get("recent_items");
  const recentIds = recentItems?.value ? recentItems.value.replace("[", "").replace("]", "") : "";
  const favoritesItems = cookieStore.get("favorites_items");
  const favoriteIds = favoritesItems?.value
    ? Object.keys(JSON.parse(favoritesItems.value)).join(",")
    : "";
  const basketItems = cookieStore.get("basket_items");
  const basketIds = basketItems?.value ? Object.keys(JSON.parse(basketItems.value)).join(",") : "";

  const [recentData, recommendedData] = await fetchRecentData(recentIds, favoriteIds, basketIds);
  const recent = recentData.data || [];
  const recommended = recommendedData.data || [];

  const decString = declOfNum(recent.length, ["товар", "товара", "товаров"]);

  return (
    <section className="page-wrapper">
      <ErrorList errorsList={[recentData, recommendedData]} />

      {recent.length > 0 ? (
        <>
          <PageHeader title="Вы смотрели" subtitle={`${recent.length} ${decString}`} />
          <ProductList backendUrl={CONFIG_APP.BACKEND_URL} variant="md" products={recent} />

          {recommended.length > 0 && (
            <section className="carousel-list">
              <CarouselProducts
                backendUrl={CONFIG_APP.BACKEND_URL}
                products={recommended}
                title="Подобрали для вас"
              />
            </section>
          )}
        </>
      ) : (
        <>
          <NotContent
            title="Вы еще не смотрели товары"
            subTitle="Сюда будут добавляться все товары которые вы просматривали ранее."
            href="/"
            buttonText="Перейти на главную"
          />
          {recommended.length > 0 && (
            <section className="carousel-list">
              <CarouselProducts
                backendUrl={CONFIG_APP.BACKEND_URL}
                products={recommended}
                title="Подобрали для вас"
              />
            </section>
          )}
        </>
      )}
    </section>
  );
}
