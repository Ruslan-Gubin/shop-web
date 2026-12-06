import styles from "./ServicesCard.module.css";

type Props = {
  children: React.ReactNode;
};

export const ServicesCard = (props: Props) => {
  return <section className={styles.root}>{props.children}</section>;
};
