import type { Metadata } from "next";
import { LinkButton } from "@/shared/ui/link-button/LinkButton";
import { ServicesCard } from "../components/ServicesCard/ServicesCard";
import { ServicesContactLink } from "../components/ServicesContactLink/ServicesContactLink";
import { ServicesList } from "../components/ServicesList/ServicesList";

export const metadata: Metadata = {
  title: "Реквизиты магазина «Радуга»",
  description:
    "Реквизиты интернет-магазина «Радуга»: ИП, ИНН, ОГРНИП, банковские реквизиты для безналичных платежей и контактные данные.",
  alternates: {
    canonical: "/services/requisites",
  },
};

export const instant = false;

export default async function RequisitesPage() {
  return (
    <section className="page-wrapper">
      <ServicesCard>
        <h2>Реквизиты</h2>

        <p>
          Мы работаем как индивидуальный предприниматель — это позволяет нам оставаться гибкими и
          лично следить за заказами. Все документы и отчётность ведутся в полном соответствии с
          действующим законодательством.
        </p>

        <h3>Основные сведения</h3>
        <ServicesList>
          <li>
            <strong>Полное наименование:</strong>
            <p>ИП [недоступно]</p>
          </li>
          <li>
            <strong>ИНН:</strong>
            <p>[недоступно]</p>
          </li>
          <li>
            <strong>ОГРНИП:</strong>
            <p>[недоступно]</p>
          </li>
        </ServicesList>

        <h3>Контактная и фактическая информация</h3>
        <ServicesList>
          <li>
            <strong>Адрес магазина (место выдачи заказов):</strong>{" "}
            <p>Донецк, Петровский район, ул. Культурная, 2</p>
          </li>
          <li>
            <strong>Телефон администратора:</strong>{" "}
            <p>
              <ServicesContactLink href="tel:+79493865786" text="+7 949 386 57 86" />
            </p>
          </li>
          <li>
            <strong>Электронная почта:</strong>
            <p>
              <ServicesContactLink
                href="mailto:gubin_ruslan@rambler.ru"
                text="gubin_ruslan@rambler.ru"
              />
            </p>
          </li>
        </ServicesList>

        <h3>Расчётные реквизиты для безналичных платежей (для юрлиц и оптовых заказов)</h3>
        <ServicesList>
          <li>
            <strong>Банк:</strong>
            <p>[недоступно]</p>
          </li>
          <li>
            <strong>Расчётный счёт:</strong>
            <p>[недоступно]</p>
          </li>
          <li>
            <strong>БИК:</strong>
            <p>[недоступно]</p>
          </li>
          <li>
            <strong>Корреспондентский счёт:</strong>
            <p>[недоступно]</p>
          </li>
          <li>
            <strong>ИНН банка:</strong>
            <p>[недоступно]</p>
          </li>
          <li>
            <strong>КПП банка:</strong>
            <p>[недоступно]</p>
          </li>
        </ServicesList>

        <h3>Назначение платежа</h3>
        <p>
          При переводе средств обязательно указывайте в назначении платежа: «Оплата по счёту
          №[номер] / заказ №[номер заказа]». Это поможет быстрее идентифицировать платёж и избежать
          задержек.
        </p>

        <h3>Важная информация</h3>
        <ServicesList>
          <li>
            <p>
              Для розничных покупателей (физлиц) оплата принимается наличными или картой при
              получении — реквизиты для перевода не требуются.
            </p>
          </li>
          <li>
            <p>
              Для оптовых заказов и безналичной оплаты с юрлицами мы выставляем счёт — запросите его
              у администратора по телефону или на email.
            </p>
          </li>
          <li>
            <p>
              Все данные, указанные на сайте, предназначены исключительно для совершения платежей и
              оформления заказов. Мы не передаём реквизиты третьим лицам и соблюдаем требования по
              защите персональных и платёжных данных.
            </p>
          </li>
          <li>
            <p>
              Если вы планируете безналичный расчёт или хотите получить счёт для организации —
              свяжитесь с нами, мы всё подготовим и подскажем, как правильно оформить платёж.
            </p>
          </li>
        </ServicesList>
      </ServicesCard>

      <footer>
        <LinkButton href="/" text="Перейти в каталог" />
      </footer>
    </section>
  );
}
