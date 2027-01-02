import type { Metadata } from "next";
import { Suspense } from "react";
import { UserActivity } from "@/views/user-activity/UserActivity";
import { BuyTogetherProductsSection } from "@/widgets/product-sections/buy-together-products/BuyTogetherProductsSection";
import { RecentlyViewedSection } from "@/widgets/product-sections/recently-viewed-products/RecentlyViewedSection";
import { RecommendedProductsSection } from "@/widgets/product-sections/recommended-products/RecommendedProductsSection";
import { SimilarProductsSection } from "@/widgets/product-sections/similar-products/SimilarProductsSection";
import {
  createQuestionAction,
  createReviewAction,
  deleteReviewAction,
  editReviewAction,
  getMetadataProductDetail,
} from "./action";
import { DetailWrapper } from "./components/DetailWrapper";
import { Skeleton } from "./components/Skeleton/Skeleton";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ select_tab: "review" | "question" }>;
};

export const generateMetadata = async (req: Props): Promise<Metadata> =>
  getMetadataProductDetail(req);

export default async function DetailPage(req: Props) {
  return (
    <section className="page-wrapper">
      <Suspense fallback={<Skeleton />}>
        <DetailWrapper params={req.params} />
      </Suspense>

      <div className="additional-content">
        {req.params && (
          <Suspense fallback={null}>
            <UserActivity
              params={req.params}
              searchParams={req.searchParams}
              createReviewAction={createReviewAction}
              editReviewAction={editReviewAction}
              deleteReviewAction={deleteReviewAction}
              createQuestionAction={createQuestionAction}
            />
          </Suspense>
        )}
        <Suspense fallback={null}>
          <SimilarProductsSection params={req.params} />
        </Suspense>
        <Suspense fallback={null}>
          <BuyTogetherProductsSection params={req.params} />
        </Suspense>
        <Suspense fallback={null}>
          <RecommendedProductsSection params={req.params} limit="30" />
        </Suspense>
        <Suspense fallback={null}>
          <RecentlyViewedSection params={req.params} />
        </Suspense>
      </div>
    </section>
  );
}
