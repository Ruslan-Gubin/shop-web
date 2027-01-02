import Link from "next/link";
import {
  fetchCanReviewProduct,
  fetchMyProductReview,
  fetchProduct,
  fetchProductQuestions,
  fetchProductReviews,
  fetchUser,
} from "@/app/action";
import {
  type CreateReviewPayload,
  type EditReviewPayload,
  type QuestionModel,
  type ReviewModel,
} from "@/app/catalog/detail/[id]/action";
import type { ResponseData } from "@/shared/types/response";
import { Button } from "@/shared/ui/button-main/Button";
import { ErrorList } from "../error-list/ErrorList";
import { ActivityQuestions } from "./activity/questions/ActivityQuestions";
import { ActivityReviews } from "./activity/reviews/ActivityReviews";
import styles from "./UserActivity.module.css";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ select_tab: "review" | "question" }>;
  createQuestionAction: (
    question: string,
    product_id: string,
  ) => Promise<ResponseData<QuestionModel>>;
  createReviewAction: (payload: CreateReviewPayload) => Promise<{
    status: string;
    errors: Record<string, string>;
    data: ReviewModel | null;
    message: string;
  }>;
  editReviewAction: (
    review_id: number,
    payload: EditReviewPayload,
  ) => Promise<{
    status: string;
    errors: Record<string, string>;
    data: ReviewModel | null;
    message: string;
  }>;
  deleteReviewAction: (review_id: number) => Promise<ResponseData<null>>;
};

export const UserActivity = async (props: Props) => {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const product_id = params.id;

  const select = searchParams.select_tab === "question" ? "question" : "review";

  const [userData, reviewsData, canReviewData, myReviewData, productData, questionData] =
    await Promise.all([
      fetchUser(),
      fetchProductReviews(product_id, "1", "30"),
      fetchCanReviewProduct(product_id),
      fetchMyProductReview(product_id),
      fetchProduct(product_id),
      fetchProductQuestions(product_id, "1", "30"),
    ]);

  const canReview = typeof canReviewData.data === "boolean" ? canReviewData.data : false;
  const myReview = myReviewData.data;
  const isRegister = userData.data !== null;

  const reviewsOptions =
    reviewsData.data && reviewsData.data.totalCount > 0
      ? {
          rating: productData.data?.rating || 0,
          count: reviewsData.data.totalCount,
        }
      : null;

  return (
    <section className={styles.root}>
      <ErrorList errorsList={[canReviewData, myReviewData]} />
      <ul className={styles.headerSelect}>
        <li>
          <Link
            href={`/catalog/detail/${product_id}?select_tab=review`}
            scroll={false}
            aria-current={select === "review" ? "page" : undefined}
            className={
              select === "review"
                ? `${styles.selectItem} ${styles.selectItemActive}`
                : styles.selectItem
            }
          >
            <h3>Оценки</h3>
            {reviewsData.data && reviewsData.data.totalCount > 0 && (
              <span className={styles.selectCount}>{reviewsData.data.totalCount}</span>
            )}
          </Link>
        </li>
        <li>
          <Link
            href={`/catalog/detail/${product_id}?select_tab=question`}
            scroll={false}
            aria-current={select === "question" ? "page" : undefined}
            className={
              select === "question"
                ? `${styles.selectItem} ${styles.selectItemActive}`
                : styles.selectItem
            }
          >
            <h3>Вопросы</h3>
            {questionData.data && questionData.data.totalCount > 0 && (
              <span className={styles.selectCount}>{questionData.data.totalCount}</span>
            )}
          </Link>
        </li>
      </ul>

      {select === "review" &&
        reviewsData.data &&
        (reviewsData?.data?.totalCount > 0 || canReview) && (
          <ActivityReviews
            deleteReviewAction={props.deleteReviewAction}
            myReview={myReview}
            canReview={canReview}
            totalRating={reviewsOptions?.rating || 0}
            reviews={reviewsData?.data?.reviews || []}
            product_id={product_id}
            totalCount={reviewsData?.data?.totalCount || 0}
            createReviewAction={props.createReviewAction}
            editReviewAction={props.editReviewAction}
          />
        )}

      {select === "review" && reviewsData?.data && reviewsData?.data?.totalCount === 0 && (
        <div>Пока товар не оценили</div>
      )}

      {select === "question" &&
        questionData.data &&
        (questionData.data.totalCount > 0 || isRegister) && (
          <ActivityQuestions
            isRegister={isRegister}
            product_id={product_id}
            createQuestionAction={props.createQuestionAction}
            questions={questionData?.data?.questions || []}
            totalCount={questionData?.data?.totalCount || 0}
          />
        )}

      {select === "question" && questionData.data && questionData?.data?.totalCount === 0 && (
        <div>Нет вопросов к товару</div>
      )}

      {select === "review" && reviewsData.data && reviewsData?.data?.totalCount > 0 && (
        <Link href={`/reviews/${product_id}`}>
          <Button size="md" variant="solid" variantColor="accent">
            Смотреть все отзывы
          </Button>
        </Link>
      )}

      {select === "question" && questionData.data && questionData?.data?.totalCount > 0 && (
        <Link href={`/questions/${product_id}`}>
          <Button size="md" variant="solid" variantColor="accent">
            Смотреть все вопросы
          </Button>
        </Link>
      )}
    </section>
  );
};
