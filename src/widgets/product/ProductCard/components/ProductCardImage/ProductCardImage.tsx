"use client";
import Image from "next/image";
import type { CSSProperties } from "react";
import type { PhotoModel } from "@/app/action";
import { EMPTY_IMG_SVG } from "@/shared/helpers/listenerImgError";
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
              <Image
                className={styles.imgItem}
                src={`${props.backendUrl}${photo.url}`}
                alt={`${props.backendUrl}${photo.url}`}
                onError={(e) => {
                  if (!e.currentTarget.src.startsWith("data:image/svg+xml")) {
                    e.currentTarget.removeAttribute("srcset");
                    e.currentTarget.removeAttribute("sizes");
                    e.currentTarget.src = EMPTY_IMG_SVG;
                  }
                }}
                loading="eager"
                width={326}
                height={434.66}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.container}>
          <picture className={styles.imgItemPicture}>
            <Image
              width={326}
              height={434.66}
              src={EMPTY_IMG_SVG}
              className={styles.imgItem}
              alt="Фото не найдено"
            />
          </picture>
        </div>
      )}
    </div>
  );
};
