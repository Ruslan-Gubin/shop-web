import { cookies } from "next/headers";
import { fetchRecommendedProducts } from "@/app/action";
import { CONFIG_APP } from "@/shared/config/config";
import { ProductSection } from "@/widgets/product/product-section/ProductSection";

type Props = {
  params?: Promise<{ id: string }>;
  limit: string;
};

export const RecommendedProductsSection = async (props: Props) => {
  const cookieStore = await cookies();

  const recentItems = cookieStore.get("recent_items");
  const favoritesItems = cookieStore.get("favorites_items");
  const basketItems = cookieStore.get("basket_items");

  const params = await props?.params;
  const product_id = params?.id;

  const favoriteIds = favoritesItems?.value
    ? Object.keys(JSON.parse(favoritesItems.value)).join(",")
    : "";
  const basketIds = basketItems?.value ? Object.keys(JSON.parse(basketItems.value)).join(",") : "";

  const getAllRecentIds = (cookieValue: string | undefined, product_id: string | undefined) => {
    const result = [];

    if (typeof cookieValue === "string") {
      const ids = cookieValue.replace("[", "").replace("]", "").split(",");

      for (let i = 0; i < ids.length; i++) {
        result.push(ids[i]);
      }
    }

    if (product_id && !result.includes(product_id)) {
      result.push(product_id);
    }

    return result.join(",");
  };

  const allRecentIds = getAllRecentIds(recentItems?.value, product_id);

  const recommendedData = await fetchRecommendedProducts(
    favoriteIds,
    basketIds,
    allRecentIds,
    props.limit,
  );

  const recommended =
    recommendedData.status === "success" && Array.isArray(recommendedData.data)
      ? recommendedData.data
      : [];

  return (
    <>
      {recommended.length > 0 && (
        <ProductSection
          backendUrl={CONFIG_APP.BACKEND_URL}
          title="Рекомендуем"
          products={recommended}
        />
      )}
    </>
  );
};
