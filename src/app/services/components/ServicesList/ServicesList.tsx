import styles from "./ServicesList.module.css";

type Props = {
  children: React.ReactNode;
};

export const ServicesList = (props: Props) => {
  return <ul className={styles.root}>{props.children}</ul>;
};
