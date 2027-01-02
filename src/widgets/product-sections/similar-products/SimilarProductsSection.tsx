import { fetchSimilarProducts } from "@/app/action";
import { CONFIG_APP } from "@/shared/config/config";
import { CarouselProducts } from "@/widgets/carousel-products/CarouselProducts";

type Props = {
  params?: Promise<{ id: string }>;
};

export const SimilarProductsSection = async (props: Props) => {
  const params = await props?.params;
  const product_id = params?.id;

  const similarData = await fetchSimilarProducts(product_id || "");

  const similar =
    similarData.status === "success" && Array.isArray(similarData.data) ? similarData.data : [];

  return (
    <>
      {similar.length > 0 && (
        <CarouselProducts
          backendUrl={CONFIG_APP.BACKEND_URL}
          products={similar}
          title="Похожие товары"
        />
      )}
    </>
  );
};
