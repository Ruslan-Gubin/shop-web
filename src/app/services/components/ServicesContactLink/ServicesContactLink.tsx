import styles from "./ServicesContactLink.module.css";

type Props = {
  href: string;
  text: string;
};

export const ServicesContactLink = (props: Props) => {
  return (
    <a href={props.href} className={styles.root}>
      {props.text}
    </a>
  );
};
