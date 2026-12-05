import type { ProductModel } from "@/app/action";
import { ProductList } from "../ProductList/ProductList";
import styles from "./ProductSection.module.css";

type Props = {
  title: string;
  products: ProductModel[];
  backendUrl: string;
};

export const ProductSection = (props: Props) => {
  return (
    <div className={styles.recommendedBlock}>
      <h2>{props.title}</h2>
      <ProductList backendUrl={props.backendUrl} products={props.products} />
    </div>
  );
};
