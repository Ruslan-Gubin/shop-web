import Link from "next/link";
import { CartSvg } from "@/shared/svg/CartSvg";
import { CloseSvg } from "@/shared/svg/CloseSvg";
import { HomeSvg } from "@/shared/svg/HomeSvg";
import { MenuSvg } from "@/shared/svg/MenuSvg";
import { NavigateHeart } from "@/shared/svg/NavigateHeart";
import { NavigateOrdersSvg } from "@/shared/svg/NavigateOrdersSvg";
import { UserSvg } from "@/shared/svg/UserSvg";
import styles from "./HeaderSkeleton.module.css";

type NavItemProps = {
  href: string;
  label: string;
  svg: React.ReactElement;
  showOnlyTablet?: boolean;
  showOnlyDesktops?: boolean;
};

const NavItem = (props: NavItemProps) => {
  return (
    <li
      className={
        props.showOnlyTablet
          ? styles.showOnlyTablet
          : props.showOnlyDesktops
            ? styles.showOnlyDesktops
            : ""
      }
    >
      <Link href={props.href} className={styles.navbarItem}>
        <div className={styles.navbarSvgContainer}>{props.svg}</div>
        <span className={styles.navbarLabel}>{props.label}</span>
      </Link>
    </li>
  );
};

export const HeaderSkeleton = () => {
  return (
    <aside className={styles.headerWrapper}>
      <aside className={styles.headerLeftSide}>
        <Link href="/">
          <h1 className={styles.logoText}>Raduga</h1>
        </Link>
        <button type="button" disabled className={styles.mobileMenuHeader}>
          <div className={styles.menuHeaderSvg}>
            <MenuSvg />
          </div>
          Каталог
        </button>
      </aside>
      <div className={styles.searchRoot}>
        <form>
          <input
            className={styles.searchInput}
            placeholder="Найти товары"
            autoComplete="off"
            name="search"
            disabled
          />
        </form>
        <button type="button" disabled tabIndex={-1} className={styles.closeSvgButton}>
          <CloseSvg />
        </button>
      </div>
      <aside className={styles.navbarContainer}>
        <ul className={styles.navbarRoot}>
          <NavItem href="/" label="" svg={<HomeSvg />} showOnlyTablet />
          <li className={styles.showOnlyTablet}>
            <button
              type="button"
              disabled
              className={`${styles.navbarItem} ${styles.navbarMenuButton}`}
            >
              <div className={styles.navbarSvgContainer}>
                <MenuSvg />
              </div>
              <span className={styles.navbarLabel} />
            </button>
          </li>
          <NavItem href="/orders" label="Заказы" svg={<NavigateOrdersSvg />} showOnlyDesktops />
          <NavItem href="/favorites" label="Избранное" svg={<NavigateHeart />} />
          <NavItem href="/profile" label="Профиль" svg={<UserSvg />} />
          <NavItem href="/basket" label="Корзина" svg={<CartSvg />} />
        </ul>
      </aside>
    </aside>
  );
};
