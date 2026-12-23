import Link from "next/link";
import { ArrowRightSvg } from "@/shared/svg/ArrowRightSvg";
import styles from "./ProfileContent.module.css";

type Props = {
  navigateList: {
    label: string;
    value: string;
    href: string;
    params?: { view: string };
  }[];
  title: string;
  profileNotice: string;
};

export const ProfileContent = (props: Props) => {
  return (
    <ul className={styles.root}>
      <li>
        <h2 className={styles.title}>{props.title}</h2>
      </li>
      {props.navigateList.map((item) => (
        <li key={item.label}>
          <Link className={styles.navigateItem} href={item.href}>
            <div className={styles.navigateItemLeftSide}>
              <span className={styles.navigateItemTextLabel}>{item.label}</span>
              {item.value && <span className={styles.navigateItemText}>{item.value}</span>}
            </div>

            <div className={styles.navigateItemRightSide}>
              {item.href.length > 0 && <ArrowRightSvg />}
            </div>
          </Link>
        </li>
      ))}
      {props.profileNotice && (
        <li className={styles.profileNotice}>
          <Link href={"/profile/settings"}>
            ⚠️ <span className={styles.profileNoticeText}>{props.profileNotice}</span>
          </Link>
        </li>
      )}
    </ul>
  );
};
