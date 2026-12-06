import Link from "next/link";
import styles from "./ServicesAddressLink.module.css";

type Props = {
  children: React.ReactNode;
  href: string;
};

export const ServicesAddressLink = (props: Props) => {
  return (
    <Link href={props.href} className={styles.root}>
      {props.children}
    </Link>
  );
};
