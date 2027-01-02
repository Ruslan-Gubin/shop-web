import { fetchBuyTogetherProducts } from "@/app/action";
import { CONFIG_APP } from "@/shared/config/config";
import { CarouselProducts } from "@/widgets/carousel-products/CarouselProducts";

type Props = {
  params?: Promise<{ id: string }>;
};

export const BuyTogetherProductsSection = async (props: Props) => {
  const params = await props?.params;
  const product_id = params?.id;

  const buyTogetherData = await fetchBuyTogetherProducts([product_id].join(","));

  const buyTogether =
    buyTogetherData.status === "success" && Array.isArray(buyTogetherData.data)
      ? buyTogetherData.data
      : [];

  return (
    <>
      {buyTogether.length > 0 && (
        <CarouselProducts
          backendUrl={CONFIG_APP.BACKEND_URL}
          products={buyTogether}
          title="С этим товаром покупают"
        />
      )}
    </>
  );
};
