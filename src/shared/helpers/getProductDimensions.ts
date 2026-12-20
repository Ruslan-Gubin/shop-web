import type { ProductModel } from "@/app/action";

const formatNumber = (value: number): string => String(Math.round(value * 1000) / 1000);

const getDimensionUnit = (values: number[]) => {
  const max = Math.max(...values);

  let suffix = "мм";
  let divisor = 1;

  if (max >= 1000) {
    suffix = "м";
    divisor = 1000;
  }

  if (max >= 100) {
    suffix = "см";
    divisor = 10;
  }

  return { suffix, divisor };
};

export const getProductDimensions = (product: ProductModel | null) => {
  const result: { label: string; value: string }[] = [];

  if (!product) {
    return result;
  }

  const dimensionItems = [
    { label: "Ширина", value: product.width },
    { label: "Высота", value: product.height },
    { label: "Длина", value: product.length },
  ].filter((item) => Number.isFinite(item.value));

  if (dimensionItems.length > 0) {
    const unit = getDimensionUnit(dimensionItems.map((item) => item.value));

    for (const item of dimensionItems) {
      result.push({
        label: item.label,
        value: `${formatNumber(item.value / unit.divisor)}${unit.suffix}`,
      });
    }
  }

  if (Number.isFinite(product.weight)) {
    result.push({
      label: "Вес",
      value:
        product.weight >= 1000
          ? `${formatNumber(product.weight / 1000)}кг`
          : `${formatNumber(product.weight)}г`,
    });
  }

  return result;
};
