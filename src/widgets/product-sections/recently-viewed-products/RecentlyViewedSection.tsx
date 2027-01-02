import { cookies } from "next/headers";
import { fetchProductsByIds } from "@/app/action";
import { CONFIG_APP } from "@/shared/config/config";
import { CarouselProducts } from "@/widgets/carousel-products/CarouselProducts";

type Props = {
  params?: Promise<{ id: string }>;
};

export const RecentlyViewedSection = async (props: Props) => {
  const cookieStore = await cookies();
  const recentItems = cookieStore.get("recent_items");

  const params = await props?.params;
  const product_id = params?.id;

  const getRecentIds = (cookieValue: string | undefined, product_id: string | undefined) => {
    const result = [];

    if (typeof cookieValue === "string") {
      const ids = cookieValue.replace("[", "").replace("]", "").split(",");

      for (let i = 0; i < ids.length; i++) {
        const id = ids[i];

        if (product_id !== id) {
          result.push(id);
        }
      }
    }

    return result.join(",");
  };

  const ids = getRecentIds(recentItems?.value, product_id);

  const recentData = await fetchProductsByIds(ids);
  const recent =
    recentData.status === "success" && Array.isArray(recentData.data) ? recentData.data : [];

  return (
    <>
      {recent.length > 0 && (
        <CarouselProducts
          backendUrl={CONFIG_APP.BACKEND_URL}
          headerLink={recent.length > 6 ? { text: "Смотреть все", href: "/recent" } : undefined}
          products={recent}
          title="Вы недавно смотрели"
        />
      )}
    </>
  );
};
