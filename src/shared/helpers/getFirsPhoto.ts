import type { PhotoModel } from "@/app/action";
import { CONFIG_APP } from "../config/config";
import { EMPTY_IMG_SVG } from "./listenerImgError";

export const getFirsPhoto = (photos: PhotoModel[] | undefined) =>
  Array.isArray(photos) &&
  photos.length > 0 &&
  photos[0]?.url &&
  typeof photos[0].url === "string" &&
  photos[0].url.includes("uploads/")
    ? `${CONFIG_APP.BACKEND_URL}${photos[0].url}`
    : EMPTY_IMG_SVG;
