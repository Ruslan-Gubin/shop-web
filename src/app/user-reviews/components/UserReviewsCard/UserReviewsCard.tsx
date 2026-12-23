import Image from "next/image";
import Link from "next/link";
import type { ProductModel } from "@/app/action";
import { EMPTY_IMG_SVG } from "@/shared/helpers/listenerImgError";
import { getUserReviewsProductPath } from "../../helpers/url";
import type { UserReviewsViewFlag } from "../../types";
import styles from "./UserReviewsCard.module.css";

type Props = {
  product: ProductModel;
  viewFlag: UserReviewsViewFlag;
  backendUrl: string;
};

export const UserReviewsCard = (props: Props) => {
  const href = getUserReviewsProductPath(props.viewFlag, props.product.id);
  const image =
    Array.isArray(props.product.photos) &&
    props.product.photos.length > 0 &&
    typeof props.product.photos?.[0]?.url === "string"
      ? `${props.backendUrl}${props.product.photos[0].url}`
      : EMPTY_IMG_SVG;

  return (
    <Link href={href} className={styles.root} aria-label={props.product.name || "Товар"}>
      <picture className={styles.imageContainer}>
        <Image
          className={styles.image}
          src={image}
          alt={image}
          onError={(e) => {
            if (!e.currentTarget.src.startsWith("data:image/svg+xml")) {
              e.currentTarget.removeAttribute("srcset");
              e.currentTarget.removeAttribute("sizes");
              e.currentTarget.src = EMPTY_IMG_SVG;
            }
          }}
          loading="eager"
          width={72}
          height={96}
        />
      </picture>

      <div className={styles.info}>
        {props.product.brand_name.length > 0 && (
          <span className={styles.brand}>{props.product.brand_name}</span>
        )}
        {props.product.name.length > 0 && <span className={styles.name}>{props.product.name}</span>}
        {props.product.description.length > 0 && (
          <p className={styles.description}>{props.product.description}</p>
        )}
      </div>
    </Link>
  );
};
