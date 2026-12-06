import type { Metadata } from "next";
import type { WarehouseModel } from "@/app/checkout/action";
import { fetchContactsWarehouses } from "@/app/services/contacts/action";
import { LinkButton } from "@/shared/ui/link-button/LinkButton";
import { ErrorList } from "@/views/error-list/ErrorList";
import { UpdateToken } from "@/views/UpdateToken/UpdateToken";
import { ServicesAddressLink } from "../components/ServicesAddressLink/ServicesAddressLink";
import { ServicesCard } from "../components/ServicesCard/ServicesCard";
import { ServicesContactLink } from "../components/ServicesContactLink/ServicesContactLink";
import { ServicesList } from "../components/ServicesList/ServicesList";

export const metadata: Metadata = {
  title: "Способы оплаты — наличными и картой",
  description:
    "Узнайте способы оплаты товаров в интернет-магазине: наличными при самовывозе, банковской картой на кассе или онлайн-оплатой на сайте. Без скрытых комиссий.",
};

const methods = [
  {
    title: "Наличными",
    place: "При самовывозе и курьерской доставке",
    details: "Оплатите наличными при получении заказа в магазине или при доставке курьером",
  },
  {
    title: "Банковской картой",
    place: "При самовывозе в магазине",
    details: "Оплата картой Visa, Mastercard, МИР на кассе при самовывозе",
  },
  {
    title: "Онлайн-оплата картой",
    place: "Скоро будет доступна",
    details: "Оплата на сайте появится в ближайшее время",
  },
];

const steps = [
  {
    title: "Корзина и оформление",
    text: "Выберите товары, укажите самовывоз и удобное время получения.",
  },
  {
    title: "Выбор способа",
    text: "На этапе оформления отметьте «Оплатить при получении» или «Оплатить онлайн».",
  },
  {
    title: "Подтверждение",
    text: "При самовывозе оплачиваете на кассе наличными или картой.",
  },
  {
    title: "Получение",
    text: "Когда заказ собран, вы получаете уведомление в личном кабинете и забираете товар в магазине.",
  },
];

const guarantees = [
  {
    title: "Прозрачность",
    text: "Итоговая сумма видна до оплаты, скрытых комиссий нет.",
  },
  {
    title: "Возврат",
    text: "Если товар не подошёл, мы готовы рассмотреть вопрос индивидуально. Условия уточняйте у администратора.",
  },
];

export default async function PaymentPage() {
  const warehousesData = await fetchContactsWarehouses();
  const warehouses: WarehouseModel[] =
    warehousesData.status === "success" && warehousesData.data ? warehousesData.data : [];

  const defaultWarehouse = warehouses.find((w) => w.address && w.is_active && w.default_warehouse);
  const firstActiveWarehouse = warehouses.find((w) => w.address && w.is_active);
  const targetWarehouse = defaultWarehouse ? defaultWarehouse : (firstActiveWarehouse ?? null);
  const targetAddress = targetWarehouse?.address ?? null;

  return (
    <section className="page-wrapper">
      {warehousesData.tokens && <UpdateToken tokens={warehousesData.tokens} />}
      <ErrorList errorsList={[warehousesData]} />
      <ServicesCard>
        <h2>Способы оплаты</h2>
        <p>
          В нашем магазине вы можете оплатить покупку наличными или банковской картой при получении
          заказа. Онлайн-оплата появится в скором будущем.
        </p>

        <h3>Доступные способы</h3>
        <ServicesList>
          {methods.map((method) => (
            <li key={method.title}>
              <strong>{method.title}</strong>
              <p>{method.place}</p>
              <p>{method.details}</p>
            </li>
          ))}
        </ServicesList>

        <h3>Как оплатить заказ</h3>
        <ServicesList>
          {steps.map((step) => (
            <li key={step.title}>
              <strong>{step.title}</strong>
              <p>{step.text}</p>
            </li>
          ))}
        </ServicesList>

        <h3>Безопасность и гарантии</h3>
        <ServicesList>
          {guarantees.map((item) => (
            <li key={item.title}>
              <strong>{item.title}</strong>
              <p>{item.text}</p>
            </li>
          ))}
        </ServicesList>

        <p>
          Нужна помощь с оплатой или не уверены, какой способ выбрать? можете позвонить на номер
          телефона <ServicesContactLink href="tel:+79493865786" text="+7 949 386 57 86" />
          или написать на почту{" "}
          <ServicesContactLink
            href="mailto:gubin_ruslan@rambler.ru"
            text="gubin_ruslan@rambler.ru"
          />
          .
        </p>
        {targetAddress && (
          <p>
            Магазин находится по адресу:{" "}
            <ServicesAddressLink href="/services/contacts">
              {`${targetAddress.place || ""}, ${targetAddress.name}`}
            </ServicesAddressLink>
          </p>
        )}
        <p>
          Если хотите всё увидеть своими глазами — приходите к нам в магазин. Мы с радостью поможем
          с выбором.
        </p>
      </ServicesCard>

      <footer>
        <LinkButton href="/" text="Перейти в каталог" />
      </footer>
    </section>
  );
}
