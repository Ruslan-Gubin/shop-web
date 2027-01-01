import styles from "./Skeleton.module.css";

export const Skeleton = () => {
  return (
    <div className={styles.root} aria-hidden="true">
      <div className={styles.header}>
        <div className={styles.breadcrumbs}>
          <span className={styles.back} />
          <div className={styles.crumbs}>
            <span className={`${styles.crumb} ${styles.crumbShort}`} />
            <span className={styles.crumb} />
            <span className={styles.crumb} />
            <span className={`${styles.crumb} ${styles.crumbWide}`} />
          </div>
        </div>
        <div className={styles.actions}>
          <span className={styles.action} />
          <span className={styles.action} />
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.photos}>
          <div className={styles.photosWrapper}>
            <div className={styles.thumbs}>
              <span className={styles.thumb} />
              <span className={styles.thumb} />
              <span className={styles.thumb} />
              <span className={styles.thumb} />
              <span className={styles.thumb} />
              <span className={styles.thumb} />
            </div>
            <div className={styles.mainPhoto} />
          </div>
        </div>

        <div className={styles.info}>
          <div className={styles.infoHeader}>
            <span className={styles.brand} />
            <div className={styles.title}>
              <span className={styles.titleLineWide} />
              <span className={styles.titleLine} />
            </div>
            <div className={styles.activity}>
              <span className={styles.activityItem} />
              <span className={styles.activityItemShort} />
            </div>
            <span className={styles.price} />
            <div className={styles.infoActions}>
              <span className={styles.button} />
              <span className={styles.buttonLight} />
            </div>
          </div>

          <div className={styles.description}>
            <span className={styles.label} />
            <div className={styles.lines}>
              <span className={styles.line} />
              <span className={styles.line} />
              <span className={`${styles.line} ${styles.lineShort}`} />
              <span className={`${styles.line} ${styles.lineShort}`} />
              <span className={`${styles.line} ${styles.lineShortest}`} />
            </div>
            <span className={styles.moreLink} />
          </div>

          <div className={styles.specs}>
            <span className={styles.label} />
            <div className={styles.specRow}>
              <span className={styles.specLabel} />
              <span className={styles.specValue} />
            </div>
            <div className={styles.specRow}>
              <span className={styles.specLabel} />
              <span className={styles.specValue} />
            </div>
            <div className={styles.specRow}>
              <span className={styles.specLabel} />
              <span className={styles.specValue} />
            </div>
            <div className={styles.specRow}>
              <span className={styles.specLabel} />
              <span className={styles.specValue} />
            </div>
          </div>

          <div className={styles.categories}>
            <div className={styles.category}>
              <span className={styles.categoryIcon} />
              <div className={styles.categoryInfo}>
                <span className={styles.categoryTitle} />
                <span className={styles.categoryLabel} />
              </div>
            </div>
            <div className={styles.category}>
              <span className={styles.categoryIcon} />
              <div className={styles.categoryInfo}>
                <span className={styles.categoryTitle} />
                <span className={styles.categoryLabel} />
              </div>
            </div>
          </div>
        </div>

        <div className={styles.basket}>
          <span className={styles.basketPrice} />
          <span className={styles.basketButton} />
          <span className={styles.basketButtonLight} />
        </div>
      </div>
    </div>
  );
};
