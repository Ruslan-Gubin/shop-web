"use client";
import type { CSSProperties } from "react";
import type { PhotoModel } from "@/app/action";
import { EMPTY_IMG_SVG, listenerImgError } from "@/shared/helpers/listenerImgError";
import styles from "./ProductCardImage.module.css";

type Props = {
  photos: PhotoModel[];
  backendUrl: string;
};

export const ProductCardImage = (props: Props) => {
  return (
    <div className={styles.container} style={{ "--count": props.photos.length } as CSSProperties}>
      {props.photos.length > 0 ? (
        <ul className={styles.track}>
          {props.photos.map((photo) => (
            <li key={photo.id} className={styles.imgItemPicture}>
              <picture>
                <img
                  key={photo.id}
                  className={styles.imgItem}
                  src={`${props.backendUrl}${photo.url}`}
                  alt="Product"
                  loading="lazy"
                  onError={listenerImgError}
                />
              </picture>
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.container}>
          <picture className={styles.imgItemPicture}>
            <img src={EMPTY_IMG_SVG} className={styles.imgItem} alt="Product img" />
          </picture>
        </div>
      )}
    </div>
  );
};
