import type { Metadata } from "next";
import type { WarehouseModel } from "@/app/checkout/action";
import { fetchContactsWarehouses } from "@/app/services/contacts/action";
import { LinkButton } from "@/shared/ui/link-button/LinkButton";
import { ErrorList } from "@/views/error-list/ErrorList";
import { UpdateToken } from "@/views/UpdateToken/UpdateToken";
import { ServicesAddressLink } from "../components/ServicesAddressLink/ServicesAddressLink";
import { ServicesCard } from "../components/ServicesCard/ServicesCard";
import { ServicesList } from "../components/ServicesList/ServicesList";

export const metadata: Metadata = {
  title: "О нас — интернет-магазин «Радуга»",
  description:
    "О магазине «Радуга» в Донецке: 25 лет работы, ассортимент товаров для дома, сада, праздника и быта. Контакты и условия покупки.",
};

const assortment = [
  "Игрушки",
  "Канцтовары",
  "Хозтовары и бытовая химия",
  "Посуда",
  "Электротовары",
  "Товары для сада и огорода",
  "Всё для праздника",
];

const attention = [
  {
    title: "Консультация и помощь",
    text: "Мы разбираемся в товарах и готовы подсказать: будь то игрушка для ребёнка или удобрение для огорода.",
  },
  {
    title: "Контроль качества",
    text: "Перед тем как товар попадает на полку, мы его проверяем — где это необходимо.",
  },
  {
    title: "Безопасная упаковка",
    text: "Хрупкие позиции (посуда и подобное) дополнительно оборачиваются плотной бумагой, любой заказ упаковывается в пакет или коробку.",
  },
  {
    title: "Самовывоз в удобное время",
    text: "В личном кабинете вы видите статус заказа и можете выбрать время, когда вам удобно забрать покупку. Весь товар хранится на складе при магазине — это помогает быстро обрабатывать заказы.",
  },
  {
    title: "Доставка по Петровскому району",
    text: "В планах. Следите за обновлениями — скоро появится ещё один способ получить заказ.",
  },
];

const steps = [
  {
    title: "Выберите товар",
    text: "Откройте каталог на сайте и найдите то, что нужно.",
  },
  {
    title: "Оформите заказ",
    text: "Укажите данные и выберите удобное время получения.",
  },
  {
    title: "Получите заказ",
    text: "Мы соберём его на складе и отправим уведомление в личный кабинет.",
  },
];

export default async function AboutPage() {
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
        <h2>О нас</h2>
        <p>
          «Радуга» — магазин в Донецке, который работает для людей уже более 25 лет. За это время
          ассортимент расширился: сегодня он охватывает основные категории повседневного спроса — от
          игрушек и товаров для праздника до хозтоваров, посуды, электротоваров и всего для сада и
          огорода.
        </p>
        <p>
          Мы не используем «мифические» акции и не завышаем изначальные цены ради скидок.
          Ассортимент формируется на основе спроса покупателей: поставщики — крупные компании из
          России, а перед поступлением в продажу товар проходит проверку. Если что-то не подошло —
          готовы рассмотреть вопрос возврата индивидуально.
        </p>
        <p>
          Нам важно, чтобы покупки были простыми и удобными, а покупатель получил нужный товар без
          спешки и сомнений. Поэтому мы не стремимся к масштабности в ущерб качеству обслуживания и
          дорожим долгосрочным доверием: чтобы в магазин возвращались, а условия оставались
          прозрачными и предсказуемыми.
        </p>

        <h3>Ассортимент</h3>
        <ServicesList>
          {assortment.map((label) => (
            <li key={label}>
              <strong>{label}</strong>
            </li>
          ))}
        </ServicesList>

        <h3>На что мы обращаем внимание</h3>
        <ServicesList>
          {attention.map((item) => (
            <li key={item.title}>
              <strong>{item.title}</strong>
              <p>{item.text}</p>
            </li>
          ))}
        </ServicesList>

        <h3>Как сделать заказ</h3>
        <ServicesList>
          {steps.map((step) => (
            <li key={step.title}>
              <strong>{step.title}</strong>
              <p>{step.text}</p>
            </li>
          ))}
        </ServicesList>

        <p>
          Если хотите всё увидеть своими глазами — приходите к нам в магазин. Мы с радостью поможем
          с выбором.
        </p>

        {targetAddress && (
          <p>
            Магазин находится по адресу:{" "}
            <ServicesAddressLink href="/services/contacts">
              {`${targetAddress.place || ""}, ${targetAddress.name}`}
            </ServicesAddressLink>
          </p>
        )}
      </ServicesCard>

      <footer>
        <LinkButton href="/" text="Перейти в каталог" />
      </footer>
    </section>
  );
}
