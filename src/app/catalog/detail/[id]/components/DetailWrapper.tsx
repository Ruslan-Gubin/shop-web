import { headers } from "next/headers";
import {
  fetchProductPricesForUser,
  fetchProductQuestions,
  fetchProductReviews,
  fetchProductSpecifications,
  fetchProductStocks,
} from "@/app/action";
import { CONFIG_APP } from "@/shared/config/config";
import { ErrorList } from "@/views/error-list/ErrorList";
import { fetchProductFullPathCategories, fetchProductIncrementView } from "../action";
import { ActionBasket } from "./ActionBasket/ActionBasket";
import { AddRecent } from "./AddRecent/AddRecent";
import { DetailHeader } from "./DetailHeader/DetailHeader";
import { DetailInfo } from "./DetailInfo/DetailInfo";
import styles from "./DetailWrapper.module.css";
import { Photos } from "./Photos/Photos";

type Props = {
  params: Promise<{ id: string }>;
};

export const DetailWrapper = async (props: Props) => {
  const params = await props.params;
  const id = params.id;

  const [
    categoriesData,
    reviewsData,
    productData,
    questionData,
    stocksData,
    pricesData,
    specificationsData,
  ] = await Promise.all([
    fetchProductFullPathCategories(id),
    fetchProductReviews(id, "1", "30"),
    fetchProductIncrementView(id),
    fetchProductQuestions(id, "1", "30"),
    fetchProductStocks(id),
    fetchProductPricesForUser(id),
    fetchProductSpecifications(id),
  ]);

  const category = categoriesData.data || [];
  const product = productData.data;
  const stocks = stocksData.data;

  const inStock = stocks ? stocks.available > 0 || !stocks.accounting : false;
  const available = stocks?.accounting ? stocks?.available : null;

  const headersList = await headers();
  const host = headersList.get("x-forwarded-host") || headersList.get("host") || "localhost:3000";
  const protocol = headersList.get("x-forwarded-proto")?.split(",")[0] || "http";
  const baseUrl = `${protocol}://${host}`;
  const fullUrl = `${baseUrl}/catalog/detail/${id}`;

  const breadcrumbs = [
    { label: "Главная", href: "/" },
    ...category.map((el) => ({
      label: el.name,
      href: `/catalog/?category=${el.id}`,
    })),
  ];

  const categoryMain =
    product?.category_id && category.length > 0
      ? category.find((el) => el.id === product?.category_id) || null
      : null;

  const reviewsOptions =
    reviewsData.data && reviewsData.data.totalCount > 0
      ? {
          rating: productData.data?.rating || 0,
          count: reviewsData.data.totalCount,
        }
      : null;

  return (
    <>
      <ErrorList
        errorsList={[
          reviewsData,
          questionData,
          categoriesData,
          productData,
          pricesData,
          specificationsData,
          stocksData,
        ]}
      />
      {product && (
        <div className={styles.root}>
          {product && <AddRecent product_id={product.id} />}
          <DetailHeader
            inStock={inStock}
            fullUrl={fullUrl}
            id={product.id}
            breadcrumbs={breadcrumbs}
          />
          <section className={styles.detailsContent}>
            <Photos
              backendUrl={CONFIG_APP.BACKEND_URL}
              photos={Array.isArray(product.photos) ? product.photos : []}
            />
            <DetailInfo
              reviewsData={reviewsOptions}
              questionCount={questionData.data?.totalCount || 0}
              categoryMain={categoryMain}
              inStock={inStock}
              available={available}
              prices={pricesData.data || []}
              product={product}
              specifications={specificationsData.data || []}
            />
            <ActionBasket
              available={available}
              inStock={inStock}
              product_id={product.id}
              prices={pricesData.data || []}
            />
          </section>
        </div>
      )}
    </>
  );
};
