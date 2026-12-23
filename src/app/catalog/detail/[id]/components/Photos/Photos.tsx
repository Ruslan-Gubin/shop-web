"use client";
import Image from "next/image";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { PhotoModel } from "@/app/action";
import { debounce } from "@/shared/helpers/debounce";
import { EMPTY_IMG_SVG } from "@/shared/helpers/listenerImgError";
import { ArrowRightSvg } from "@/shared/svg/ArrowRightSvg";
import styles from "./Photos.module.css";

type Props = {
  photos: PhotoModel[];
  backendUrl: string;
};

export const Photos = (props: Props) => {
  const [selectPhoto, setSelectPhoto] = useState<number>(0);
  const ref = useRef<HTMLUListElement | null>(null);
  const [upActive, setUpActive] = useState<boolean>(false);
  const [downActive, setDownActive] = useState<boolean>(true);

  const handleMouseEnterVariant = (index: number) => {
    if (selectPhoto !== index) {
      setSelectPhoto(index);
    }
  };

  const scrollListener = useEffectEvent(() => {
    if (ref.current) {
      const currentScroll = ref.current.scrollTop;
      if (currentScroll <= 0) {
        if (upActive) {
          setUpActive(false);
        }
      } else {
        if (!upActive) {
          setUpActive(true);
        }

        const clientHeight = ref.current.clientHeight;
        const scrollHeight = ref.current.scrollHeight;
        const isEnd = currentScroll + clientHeight >= scrollHeight;

        if (isEnd && downActive) {
          setDownActive(false);
        }

        if (!isEnd && !downActive) {
          setDownActive(true);
        }
      }
    }
  });

  useEffect(() => {
    if (!ref.current) return;
    const scrollListenerDebounce = debounce(scrollListener, 200);
    ref.current.addEventListener("scroll", scrollListenerDebounce);

    return () => {
      if (ref.current) {
        ref.current.removeEventListener("scroll", scrollListenerDebounce);
      }
    };
  }, []);

  const handleScroll = (direction: "up" | "down") => {
    if (ref.current) {
      const clientRect = ref.current.getBoundingClientRect();
      const step = clientRect.height / 6;
      const scrollTop = ref.current.scrollTop;
      const top = direction === "up" ? scrollTop - step : scrollTop + step;

      ref.current.scrollTo({ behavior: "smooth", top });
    }
  };

  return (
    <div className={styles.root}>
      <div className={styles.wrapper}>
        <div className={styles.photosContainer}>
          <ul ref={ref} className={styles.photosList}>
            {props.photos.map((photo, index) => (
              <li
                onMouseEnter={() => handleMouseEnterVariant(index)}
                key={photo.id}
                className={
                  index === selectPhoto
                    ? `${styles.photosItem} ${styles.photosItemActive} ${props.photos.length === 1 ? styles.photosItemOnePhotos : ""}`
                    : `${styles.photosItem} ${props.photos.length === 1 ? styles.photosItemOnePhotos : ""}`
                }
              >
                <button type="button" className={styles.photosItemContainerButton}>
                  {photo.url ? (
                    <picture className={styles.photosItemContainer}>
                      <Image
                        className={styles.photoSelectImg}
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
                        width={525}
                        height={700}
                      />
                    </picture>
                  ) : (
                    <picture className={styles.photosItemContainer}>
                      <Image
                        src={EMPTY_IMG_SVG}
                        alt="Фото не найдено"
                        className={styles.photoSelectImg}
                        width={525}
                        height={700}
                      />
                    </picture>
                  )}
                </button>
              </li>
            ))}
          </ul>

          {props.photos.length > 6 && (
            <>
              <button
                className={`${styles.buttonScroll} ${styles.buttonScrollUp}`}
                type="button"
                onClick={() => handleScroll("up")}
                disabled={!upActive}
              >
                <ArrowRightSvg title="Вверх" size={{ height: 16, width: 18 }} />
              </button>
              <button
                className={`${styles.buttonScroll} ${styles.buttonScrollDown}`}
                type="button"
                onClick={() => handleScroll("down")}
                disabled={!downActive}
              >
                <ArrowRightSvg title="Вниз" size={{ height: 16, width: 18 }} />
              </button>
            </>
          )}
        </div>
        <div className={styles.selectPhotoContainer}>
          {props.photos[selectPhoto]?.url ? (
            <picture>
              <Image
                className={styles.photoSelectImg}
                src={`${props.backendUrl}${props.photos[selectPhoto].url}`}
                alt={`${props.backendUrl}${props.photos[selectPhoto].url}`}
                onError={(e) => {
                  if (!e.currentTarget.src.startsWith("data:image/svg+xml")) {
                    e.currentTarget.removeAttribute("srcset");
                    e.currentTarget.removeAttribute("sizes");
                    e.currentTarget.src = EMPTY_IMG_SVG;
                  }
                }}
                loading="eager"
                width={525}
                height={700}
              />
            </picture>
          ) : (
            <picture>
              <Image
                width={525}
                height={700}
                src={EMPTY_IMG_SVG}
                className={styles.selectPhoto}
                alt="Фото не найдено"
              />
            </picture>
          )}
        </div>
      </div>
    </div>
  );
};
