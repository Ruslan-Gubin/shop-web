import type { Metadata } from "next";
import { CONFIG_APP } from "@/shared/config/config";
import { ButtonBack } from "@/shared/ui/button-back/ButtonBack";
import { NotContent } from "@/shared/ui/not-content/NotContent";
import { ErrorList } from "@/views/error-list/ErrorList";
import { fetchOrderDetailData } from "../action";
import { DeliveryInfo } from "./components/DeliveryInfo/DeliveryInfo";
import { OrderHeader } from "./components/OrderHeader/OrderHeader";
import { OrderProducts } from "./components/OrderProducts/OrderProducts";
import { PaidInfo } from "./components/PaidInfo/PaidInfo";
import { ShortageBlock } from "./components/ShortageBlock/ShortageBlock";
import styles from "./Page.module.css";

type Props = {
  id: string;
};

export const generateMetadata = async (req: {
  params: Promise<Props>;
}): Promise<Metadata> => {
  const { id } = await req.params;
  return {
    title: "Заказ — Raduga",
    description: "Детали заказа в личном кабинете интернет‑магазина Raduga.",
    alternates: {
      canonical: `/orders/${id}`,
    },
  };
};

export const instant = false;

export default async function OrderDetailPage(req: { params: Promise<Props> }) {
  const params = await req.params;
  const id = Number(params.id);

  const { orderData, productsData, userData, productsOriginData } = await fetchOrderDetailData(id);

  const order = orderData.data;
  const user = userData.data;
  const phone = user?.phone || "";
  const products = productsData.data || [];
  const productsOrigin = productsOriginData?.data || [];

  const isOwner = !!order && !!user && order.create_user_id === user.id;
  const hasShortageStocks = products.some(
    (el) => Array.isArray(el.shortage_stocks) && el.shortage_stocks.length > 0,
  );
  const canSolveShortage =
    !!order && hasShortageStocks && ["new", "processing"].includes(order.status);

  return (
    <section className="page-wrapper">

      <ButtonBack label={order?.order_number ? `Заказ № ${order.order_number}` : "Заказ"} />
      <ErrorList errorsList={[orderData, productsData, userData, productsOriginData]} />

      {phone.length === 0 ? (
        <NotContent
          title="Войдите, чтобы посмотреть заказ"
          subTitle="Детали заказа доступны после входа в аккаунт."
          href="/sign-in"
          buttonText="Войти"
        />
      ) : !order || !isOwner ? (
        <NotContent
          title="Заказ не найден"
          subTitle="Попробуйте перезагрузить страницу или вернитесь к списку заказов."
          href="/orders?all"
          buttonText="К списку заказов"
        />
      ) : (
        <div className={styles.content}>
          <aside className={styles.leftSide}>
            {canSolveShortage && <ShortageBlock orderId={order.id} products={products} />}

            <OrderHeader order={order} />

            <OrderProducts
              backendUrl={CONFIG_APP.BACKEND_URL}
              products={products}
              productsOrigin={productsOrigin}
              orderStatus={order.status}
            />

            <DeliveryInfo order={order} />
          </aside>

          <aside className={styles.rightSide}>
            <PaidInfo order={order} />
          </aside>
        </div>
      )}
    </section>
  );
}
