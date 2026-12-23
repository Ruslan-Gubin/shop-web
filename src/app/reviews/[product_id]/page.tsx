import type { Metadata } from "next";
import {
  createReviewAction,
  deleteReviewAction,
  editReviewAction,
} from "@/app/catalog/detail/[id]/action";
import { getFirsPhoto } from "@/shared/helpers/getFirsPhoto";
import { getIsLoadMoreDisabled } from "@/shared/helpers/getIsLoadMoreDisabled";
import { ErrorList } from "@/views/error-list/ErrorList";
import { ProductInfo } from "@/widgets/product/product-info/ProductInfo";
import { fetchReviewsData } from "./action";
import { ReviewFormContainer } from "./components/form/ReviewFormContainer";
import { ReviewsList } from "./components/list/ReviewsList";

export const generateMetadata = async (req: {
  params: Promise<{ product_id: string }>;
}): Promise<Metadata> => {
  const { product_id } = await req.params;
  return {
    title: "Отзывы о товаре — Raduga",
    description: "Отзывы покупателей о товаре в интернет‑магазине Raduga.",
    alternates: {
      canonical: `/reviews/${product_id}`,
    },
  };
};

export const instant = false;

export default async function ReviewsPage(req: {
  params: Promise<{ product_id: string }>;
  searchParams: Promise<{ page: string; review_id?: string }>;
}) {
  const limit = 30;
  const params = await req.params;
  const searchParams = await req.searchParams;
  const product_id = params.product_id;
  const review_id = searchParams.review_id;
  const patch = `/reviews/${product_id}`;

  const [stocksData, pricesData, productData, canReviewData, myReviewData, reviewsData] =
    await fetchReviewsData(product_id, limit, searchParams.page);

  const product = productData.data;
  const canReview = typeof canReviewData.data === "boolean" ? canReviewData.data : false;
  const myReview = myReviewData.data;
  const reviews = reviewsData.data?.reviews || [];
  const totalCount = reviewsData.data?.totalCount || 0;
  const paginationPage = reviewsData.data?.paginationPage || 1;

  const isLoadMoreDisabled = getIsLoadMoreDisabled(String(paginationPage), totalCount, limit);

  const img = getFirsPhoto(product?.photos);

  const inStock = stocksData.data
    ? stocksData.data?.available > 0 || !stocksData.data?.accounting
    : false;
  const available = stocksData.data?.accounting ? stocksData.data?.available : null;

  return (
    <section className="page-wrapper">
      <ErrorList
        errorsList={[stocksData, pricesData, productData, canReviewData, myReviewData, reviewsData]}
      />

      {product && pricesData && stocksData && (
        <ProductInfo
          inStock={inStock}
          available={available}
          img={img}
          product_name={product.name || ""}
          product_id={Number(product_id)}
          prices={pricesData.data || []}
          description={product?.description}
        />
      )}
      <ReviewFormContainer
        totalRating={product?.rating || 0}
        createReviewAction={createReviewAction}
        editReviewAction={editReviewAction}
        deleteReviewAction={deleteReviewAction}
        totalCount={totalCount}
        product_id={product_id}
        myReview={myReview}
        canReview={canReview}
      />
      <ReviewsList
        review_id={review_id || ""}
        reviews={reviews}
        searchParams={searchParams}
        isLoadMoreDisabled={isLoadMoreDisabled}
        limit={limit}
        patch={patch}
        total={totalCount}
        isHomePage
        showFullWidth
      />
    </section>
  );
}
