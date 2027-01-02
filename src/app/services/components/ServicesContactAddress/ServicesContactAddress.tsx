import { fetchWarehousesPublic } from "@/app/action";
import { ServicesAddressLink } from "../ServicesAddressLink/ServicesAddressLink";

export const ServicesContactAddress = async () => {
  const warehousesData = await fetchWarehousesPublic();
  const warehouses =
    warehousesData.status === "success" && warehousesData.data ? warehousesData.data : [];

  const defaultWarehouse = warehouses.find((w) => w.address && w.is_active && w.default_warehouse);
  const firstActiveWarehouse = warehouses.find((w) => w.address && w.is_active);
  const targetWarehouse = defaultWarehouse ? defaultWarehouse : (firstActiveWarehouse ?? null);
  const targetAddress = targetWarehouse?.address ?? null;

  return (
    <>
      {targetAddress && (
        <p>
          Магазин находится по адресу:{" "}
          <ServicesAddressLink href="/services/contacts">
            {`${targetAddress.place || ""}, ${targetAddress.name}`}
          </ServicesAddressLink>
        </p>
      )}
    </>
  );
};
