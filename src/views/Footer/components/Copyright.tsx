"use client";
import { usePathname } from "next/navigation";
import styles from "./Copyright.module.css";

export const Copyright = () => {
  const pathname = usePathname();
  const fullYear = new Date().getFullYear();

  const hasFixedBottomPanel = pathname.startsWith("/catalog/detail/");

  return (
    <span className={`${styles.copyright} ${hasFixedBottomPanel ? styles.copyrightWithPanel : ""}`}>
      © Raduga {fullYear > 2026 ? `2026-${fullYear}` : "2026"}. Все права защищены.
    </span>
  );
};
