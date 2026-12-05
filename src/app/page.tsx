import { CONFIG_APP } from "@/shared/config/config";
import { getIsLoadMoreDisabled } from "@/shared/helpers/getIsLoadMoreDisabled";
import { ErrorList } from "@/views/error-list/ErrorList";
import { UpdateToken } from "@/views/UpdateToken/UpdateToken";
import { fetchProductsMainPage } from "./action";
import { CatalogProducts } from "./catalog/Categories/Products/Products";

export default async function HomePage(req: {
  searchParams: Promise<{ page: string; name?: string }>;
}) {
  const patch = "/";
  const limit = 30;
  const searchParams = await req.searchParams;
  const productsData = await fetchProductsMainPage(limit, searchParams.page);
  const paginationPage = productsData.data?.paginationPage;
  const totalCount = productsData.data?.totalCount || 0;
  const products = productsData.data?.products || [];

  const isLoadMoreDisabled = getIsLoadMoreDisabled(paginationPage, totalCount, limit);

  return (
    <section className="page-wrapper">
      {productsData?.tokens && <UpdateToken tokens={productsData.tokens} />}
      <ErrorList errorsList={[productsData]} />
      <CatalogProducts
        backendUrl={CONFIG_APP.BACKEND_URL}
        key={patch}
        limit={limit}
        total={totalCount}
        patch={patch}
        isLoadMoreDisabled={isLoadMoreDisabled}
        searchParams={searchParams}
        products={products}
        showFullWidth={true}
        isHomePage
      />
    </section>
  );
}
