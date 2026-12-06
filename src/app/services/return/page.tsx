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
  title: "Возврат и обмен товаров — без сложностей",
  description:
    "Если товар не подошёл или пришёл с браком — приходите в магазин с чеком, мы обсудим возврат или обмен индивидуально. Без скрытых условий.",
};

const conditions = [
  {
    title: "Товар не использовался",
    details: "Сохранён товарный вид, ярлыки, упаковка",
  },
  {
    title: "Есть подтверждение покупки",
    details: "Чек (бумажный/электронный) или данные заказа в личном кабинете",
  },
  {
    title: "Сроки",
    details: "Обсуждаются индивидуально при обращении",
  },
  {
    title: "Исключения",
    details: "Товары, не подлежащие возврату по закону (личная гигиена и т.п.)",
  },
];

const steps = [
  {
    title: "Принесите товар в магазин",
    text: "Лучше сразу с чеком или номером заказа.",
  },
  {
    title: "Расскажите администратору",
    text: "Объясните, что не подошло: цвет, размер, функционал или обнаружен брак.",
  },
  {
    title: "Дождитесь проверки",
    text: "Мы посмотрим состояние товара и сверим данные покупки.",
  },
  {
    title: "Получите решение",
    text: "Если возврат возможен — вернём деньги или предложим обмен на другой товар.",
  },
];

const specialCases = [
  {
    title: "Брак или дефект",
    text: "Если товар пришёл с недостатком, мы примем его даже без идеальной упаковки — главное, чтобы была понятна причина.",
  },
  {
    title: "Онлайн-заказ",
    text: "Порядок тот же: приходите в магазин, покажите подтверждение заказа, мы всё проверим.",
  },
  {
    title: "Индивидуальные ситуации",
    text: "Если случай нестандартный (например, заказ собирали под запрос) — обсудим отдельно.",
  },
];

const guarantees = [
  {
    title: "Никаких скрытых условий",
    text: "Всё обсуждаем открыто с администратором.",
  },
  {
    title: "Честная проверка",
    text: "Осматриваем товар при вас, фиксируем состояние.",
  },
  {
    title: "Возврат средств",
    text: "Способ возврата согласуется отдельно (наличные или на карту — если оплата была безналом).",
  },
];

export default async function ReturnPage() {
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
        <h2>Возврат и обмен товаров</h2>
        <p>
          В «Радуге» мы не хотим, чтобы покупатель остался с ненужной вещью. Если товар не оправдал
          ожиданий или оказался с недостатком — мы готовы рассмотреть возврат или обмен. Решение
          принимается индивидуально, чтобы учесть все детали.
        </p>

        <h3>Условия возврата</h3>
        <ServicesList>
          {conditions.map((item) => (
            <li key={item.title}>
              <strong>{item.title}</strong>
              <p>{item.details}</p>
            </li>
          ))}
        </ServicesList>

        <h3>Пошагово — что делать</h3>
        <ServicesList>
          {steps.map((step) => (
            <li key={step.title}>
              <strong>{step.title}</strong>
              <p>{step.text}</p>
            </li>
          ))}
        </ServicesList>

        <h3>Особые случаи</h3>
        <ServicesList>
          {specialCases.map((item) => (
            <li key={item.title}>
              <strong>{item.title}</strong>
              <p>{item.text}</p>
            </li>
          ))}
        </ServicesList>

        <h3>Безопасность и прозрачность</h3>
        <ServicesList>
          {guarantees.map((item) => (
            <li key={item.title}>
              <strong>{item.title}</strong>
              <p>{item.text}</p>
            </li>
          ))}
        </ServicesList>

        <p>
          Нужна помощь или хотите заранее уточнить условия? можете позвонить на номер телефона{" "}
          <ServicesContactLink href="tel:+79493865786" text="+7 949 386 57 86" />.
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
