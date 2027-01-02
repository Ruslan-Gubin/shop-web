# Правила перехода страниц на стриминговую структуру

Дата: 2027-01-02
Статус: инструкция для последовательной миграции остальных страниц
Эталон: `src/app/catalog/detail/[id]/page.tsx` и `src/widgets/product-sections/`

## 1. Цель

Привести все страницы проекта к одной схеме:

- страница сразу отдаёт статическую оболочку и не ждёт данные;
- каждый независимый блок данных рендерится своей async-секцией за своим `<Suspense>`;
- блоки загружаются и стримятся независимо друг от друга, не блокируя первый экран;
- презентационные компоненты не знают, откуда взялись данные;
- одинаковые запросы к бэкенду не дублируются по разным `action.ts`.

Главный принцип: **страница — это композиция, данные живут в блоках, а не в `page.tsx`.**

## 2. Эталон: что сделано в карточке товара

### 2.1. `page.tsx`

`src/app/catalog/detail/[id]/page.tsx`:

- не является `async`;
- не читает `params`, `cookies`, `headers` и не ждёт данные;
- передаёт `params` как `Promise` внутрь секций;
- каждый независимый блок обёрнут в собственный `<Suspense>`;
- у первого блока есть скелетон `Skeleton`;
- `instant = false` убран.

Схема страницы:

```tsx
export default function Page(req: Props) {
  return (
    <section className="page-wrapper">
      <Suspense fallback={<Skeleton />}>
        <DetailWrapper params={req.params} />
      </Suspense>

      <Suspense fallback={<SectionSkeleton />}>
        <SectionA params={req.params} />
      </Suspense>

      <Suspense fallback={<SectionSkeleton />}>
        <SectionB params={req.params} />
      </Suspense>
    </section>
  );
}
```

### 2.2. Серверные блоки

- `DetailWrapper` — маршрутный серверный блок: разворачивает `params`, делает запросы, готовит данные и рендерит презентационные компоненты;
- `UserActivity` — отдельный независимый серверный блок;
- `src/widgets/product-sections/*/*Section.tsx` — переиспользуемые серверные секции товаров («Похожие», «С этим товаром покупают», «Рекомендуем», «Вы недавно смотрели»);
- каждая секция сама получает нужные данные, готовит заголовок, пустое состояние и рендерит `CarouselProducts` / `ProductSection`.

### 2.3. Презентационные компоненты

`CarouselProducts`, `ProductList`, `ProductCard`, `ProductSection` остаются презентационными:

- получают готовый `products: ProductModel[]`, заголовок и простые флаги/ссылки;
- не вызывают `fetchService`;
- не разбирают `cookies` и не решают, какой запрос делать.

## 3. Обязательные правила структуры страницы

### Правило 1. Страница не ждёт данные

`page.tsx` отвечает только за композицию:

- не должен быть `async`, если для этого нет отдельной причины;
- не должен вызывать `await params`, `await searchParams`, `await cookies()`, `await headers()`;
- не должен вызывать `fetchService` и `fetch*` напрямую;
- не должен парсить cookie и собирать id товаров;
- не должен содержать бизнес-логику блоков.

Runtime-данные (`params`, `searchParams`, `cookies()`, `headers()`) разворачиваются внутри той секции, которой они нужны.

### Правило 2. Один независимый блок — один `<Suspense>`

- каждый блок, у которого есть собственный запрос или собственная задержка, оборачивается в отдельный `<Suspense>`;
- нельзя оборачивать все блоки в один общий `<Suspense>`, это возвращает ожидание самого медленного запроса;
- соседние `Suspense`-границы стримятся независимо и параллельно;
- порядок появления блоков на экране может отличаться от порядка запросов — это нормально.

### Правило 3. У видимого блока должен быть скелетон

- для видимого контента `fallback={null}` не использовать; в карточке товара секции пока оставлены с `fallback={null}` — это осознанно отложено, заменить на скелетоны позже;
- скелетон должен примерно совпадать с итоговым блоком по высоте/ширине, чтобы не было CLS;
- если размер блока заранее неизвестен, зарезервировать `min-height`;
- `fallback={null}` допустим только для невизуальной работы: аналитика, скрытые поля, метаданные, а также как зафиксированное временное исключение в карточке товара;
- у декоративного скелетона должен быть `aria-hidden="true"` (как в `Skeleton.tsx`).

### Правило 4. Независимые запросы внутри блока — параллельно

Внутри одной секции несколько независимых запросов выполняются через `Promise.all` / `fetchService.fetchChain`, а не последовательными `await`.

### Правило 5. Данные и тексты готовит серверный блок

- серверный компонент выбирает данные, склонения, заголовки, пустые состояния, ссылки;
- презентационный компонент получает готовые строки и массивы;
- не дублировать один и тот же текст в `page.tsx` и в компоненте;
- не добавлять в презентационный компонент условия выбора текста, если это не его роль.

### Правило 6. Пропсы должны быть простыми и обязательными

- не использовать `params?: Promise<...>` без необходимости;
- не подставлять `|| ""` для «спасания» отсутствующего id;
- если секции нужен только id — передавать `productId: string`;
- если секция разворачивает `params` сама — тип должен быть обязательным:

```tsx
type Props = {
  params: Promise<{ id: string }>;
};
```

### Правило 7. Без раннего `return`

По правилам проекта условный рендер делается тернарником или `&&` внутри JSX, без `if (!data) return ...;` перед основным `return`.

### Правило 8. Ошибки и пустые состояния не маскировать

- ошибка запроса не должна молча превращаться в «пустой список», если пользователь должен понимать, что что-то пошло не так;
- для блока допустим `ErrorList` или отдельное сообщение;
- если блок необязательный и его отсутствие допустимо, это должно быть осознанным решением, а не случайным `|| []`.

### Правило 9. SEO и стриминг

- важный для индексации контент (название товара, цена, описание, отзывы) должен приходить серверным стримом, а не только клиентским запросом;
- скелетон из `div`/`span` сам по себе SEO не вредит: это валидная декоративная разметка;
- скелетон не должен быть единственным содержимым страницы;
- если товар/сущность не найдены, нельзя просто отдавать `200` с пустым содержимым;
- `notFound()` после начала стрима даёт `200 + noindex`, поэтому для сущностей с важным 404 нужно решать проверку до старта стрима или осознанно принимать это поведение;
- если LCP-элемент (главное фото, заголовок) лежит внутри `Suspense`, он ждёт разрешения границы — такие элементы стоит выносить в более быстрый блок или кэшировать данные.

### Правило 10. Ленивая загрузка по скроллу — только для второстепенных блоков

В Next.js нет встроенной опции «не выполнять серверный запрос, пока блок не попал во вьюпорт».

Если блок действительно нужно грузить по скроллу:

- делать клиентский компонент с `IntersectionObserver` (в проекте уже есть `src/shared/hooks/useIntersectionObserver.ts`);
- по пересечению вызывать server action или route handler;
- показывать скелетон с зарезервированной высотой;
- после загрузки не запускать запрос повторно;
- не применять это к SEO-важным блокам (описание, отзывы, характеристики);
- не передавать серверный компонент «как ребёнка» в клиентский ленивый враппер в надежде, что он не отрендерится на сервере: серверный компонент всё равно попадёт в RSC-пейлоад. Нужен отложенный вызов данных.

### Правило 11. Кэш и дедупликация запросов

- один endpoint — одна общая функция в `src/app/action.ts` (см. раздел 5);
- одинаковые данные должны запрашиваться с одинаковыми `url`, `params`, `tags`, `revalidate`;
- разные `tags`/`revalidate` у одного и того же URL создают разные ключи кэша/дедупликации;
- одинаковые GET-запросы в пределах одного рендера мемоизируются React/Next — на это можно опираться только при одинаковых опциях;
- если нужен кэш между запросами, использовать существующий механизм `baseApi` (`next: { tags, revalidate }`) и проверять по логам бэкенда; при переходе на явный `"use cache"` — `cacheLife`/`cacheTag` по документации Next 16.5;
- `product/increment-view` — побочный эффект, его нельзя считать обычным кэшируемым GET; сейчас `fetchProductIncrementView` временно оставлен с `tags` и `revalidate: 60`, вопрос кэширования открыт и не блокирует миграцию;
- не полагаться на случайную дедупликацию: лучше один раз получить данные в общем серверном блоке/функции и передать дальше.

### Правило 12. `instant`

- не оставлять `export const instant = false` на мигрируемых страницах;
- после миграции проверить dev-overlay Next.js на предмет blocking-инсайтов;
- если страница проходит валидацию, можно явно поставить `export const instant = true`.

### Правило 13. Метаданные

- `generateMetadata` остаётся отдельным экспортом;
- метаданные не должны ждать данные, которые уже запрашивает страница, двумя разными способами: использовать общую функцию запроса;
- для обычных браузеров метаданные могут стримиться, для HTML-limited ботов они ждут `generateMetadata` — это нормальное поведение Next.js.

## 4. Куда что кладём

| Что | Где |
| --- | --- |
| Маршрут, композиция страницы | `src/app/<route>/page.tsx` |
| Локальный серверный блок маршрута | `src/app/<route>/components/<Name>/<Name>.tsx` |
| Переиспользуемая товарная секция | `src/widgets/product-sections/<section-name>/<Name>Section.tsx` |
| Общие серверные функции запросов | `src/app/action.ts` (общий слой проекта; отдельный `src/action.ts` не создаём) |
| Маршрутная оркестрация запросов | `src/app/<route>/action.ts` |
| Мутации формы | `src/app/<route>/action.ts` |
| Презентационный товарный блок | `src/widgets/product/...`, `src/widgets/carousel-products/...` |
| Общий UI без данных | `src/shared/ui/...` |
| Хелперы разбора cookie/id | `src/shared/helpers/...` |
| Модели/типы | остаются в текущих файлах; в один общий файл не выносим, удаляем только реальные дубли |

Правила размещения:

- не класть data-секции в `src/shared/ui` — там не должно быть доменных данных;
- не класть переиспользуемые товарные секции в `src/app/<route>/components` — их будут использовать несколько страниц;
- не импортировать `src/app/<route>/action.ts` из виджетов и других маршрутов: общие функции должны жить в `src/app/action.ts`;
- `src/widgets/product-sections/action.ts` удалён; секции импортируют общие функции из `src/app/action.ts` и не содержат собственных вызовов `fetchService`.

## 5. Общий action: `src/app/action.ts`

Общий слой проекта — `src/app/action.ts`; отдельный `src/action.ts` не создаём. Маршрутные `action.ts` содержат только маршрутную оркестрацию и мутации, общие запросы импортируют из `@/app/action`. Файл `src/widgets/product-sections/action.ts` удалён, секции берут данные из общего action.

Общие функции и текущие теги (у перечисленных функций `revalidate: 60`):

| Функция | Endpoint | tags |
| --- | --- | --- |
| `fetchProduct(id)` | `product/{id}` | `Product_${id}` |
| `fetchProductsByIds(ids)` | `product/by-ids` | `Recent_${ids}` |
| `fetchRecommendedProducts(favorite_ids, cart_ids, viewed_ids, limit)` | `product/recommended` | `Recommended_${favorite_ids}` |
| `fetchBuyTogetherProducts(ids)` | `product/buy-together` | `ProductBuyTogether_${ids}` |
| `fetchSimilarProducts(product_id)` | `product/similar/{id}` | `ProductSimilar_${product_id}` |
| `fetchProductPricesForUser(product_id)` | `product-price/for-user/{id}` | `ProductPrices_${product_id}` |
| `fetchProductStocks(product_id)` | `product-stock/product-available/{id}` | `ProductStocks_${product_id}` |
| `fetchProductSpecifications(product_id)` | `product-specifications/product/{id}` | `ProductSpecifications_${product_id}` |
| `fetchProductQuestions(product_id, page, limit)` | `product-question/product/{id}` | `Questions_${product_id}` |
| `fetchProductReviews(product_id, page, limit)` | `product-review/product/{id}` | `Reviews_${product_id}` |
| `fetchMyProductReview(product_id)` | `product-review/my/{id}` | `ReviewMy_${product_id}` |
| `fetchCanReviewProduct(product_id)` | `product/can-review/{id}` | `CanReview_${product_id}` |
| `fetchUser()` | `users/me` | `UserMe` |

Локально в `src/app/catalog/detail/[id]/action.ts` остаются:

- `fetchProductFullPathCategories(product_id)` — `product/full-path-categories/{id}`, тег `ProductCategories_${product_id}`;
- `fetchProductIncrementView(product_id)` — `product/increment-view/{id}`, тег `Product_Increment_View_${product_id}`, `revalidate: 60` (вопрос кэширования открыт); вызывается только в `DetailWrapper`;
- `getMetadataProductDetail` — метаданные маршрута;
- мутации `createQuestionAction`, `createReviewAction`, `editReviewAction`, `deleteReviewAction` — переносим позже вместе с `reviews`/`questions`.

В одном файле `src/app/action.ts` должны быть единые `tags` и `revalidate` для одного endpoint. Если разным страницам нужны разные теги, это нужно решать осознанно, а не копированием запроса.

## 6. Статус дедупликации (на 2027-01-02)

### 6.1. Уже сделано для карточки товара и товарных секций

- общие чтения из `catalog/detail/[id]/action.ts` перенесены в `src/app/action.ts`: `fetchProductQuestions`, `fetchProductReviews`, `fetchMyProductReview`, `fetchCanReviewProduct`, `fetchProductPricesForUser`, `fetchProductStocks`, `fetchProductSpecifications`, `fetchUser`;
- `src/widgets/product-sections/action.ts` удалён; функции `fetchProductsByIds`, `fetchRecommendedProducts`, `fetchBuyTogetherProducts`, `fetchSimilarProducts` живут в `src/app/action.ts`, секции импортируют их оттуда;
- `fetchProductIncrementView` вызывается только в `DetailWrapper`; в `UserActivity` вместо него используется `fetchProduct`;
- мёртвые `fetchProductDetail` и `fetchQuestionData` удалены;
- теги приведены к одному виду: `fetchProduct` — `Product_${id}`, `fetchCanReviewProduct` — `CanReview_${product_id}`, `fetchUser` — `UserMe`.

### 6.2. Что остаётся другим страницам

- `product/by-ids`, `product/recommended` и `product/buy-together` ещё дублируются в маршрутных `action.ts` (`recent`, `favorites`, `basket`, `brands`, `catalog`, `checkout`, `profile`, `orders`, `user-reviews`); при миграции этих страниц использовать `fetchProductsByIds`, `fetchRecommendedProducts`, `fetchBuyTogetherProducts`, `fetchSimilarProducts`.
- `product/{id}`, `product-price/for-user/{id}`, `product-stock/product-available/{id}`, `product-specifications/product/{id}`, `product-question/product/{id}`, `product-review/product/{id}`, `product-review/my/{id}`, `product/can-review/{id}`, `users/me` ещё дублируются в `app/questions/[product_id]/action.ts`, `app/reviews/[product_id]/action.ts`, `app/user-reviews/action.ts` и других; при миграции заменять на функции из `src/app/action.ts`.
- `users/me` на других страницах пока использует тег `ProfileData`; постепенно приводим к `fetchUser()` и тегу `UserMe`.
- `cart-discounts/active`, `promotions/active`, `warehouses/public`, `orders/order-client-counts` — кандидаты на общие функции при миграции соответствующих страниц.
- `createReviewAction`, `editReviewAction`, `deleteReviewAction`, `createQuestionAction` пока остаются в `app/catalog/detail/[id]/action.ts`; переносим позже вместе с миграцией `reviews`/`questions`.
- при переносе в `src/app/action.ts` нужно выбрать один набор `tags`/`revalidate` для каждого endpoint и использовать его везде: одинаковые `url` и `params` с разными тегами не дают общего кэша/дедупликации;
- если странице нужны данные, которые уже есть у другой её секции, лучше получить их в одной секции/общем блоке и передать дальше, а не вызывать повторно.

### 6.3. Осознанно отложенные решения

- Секции карточки товара пока используют `fallback={null}` — заменить на скелетоны позже; на новых страницах использовать скелетоны.
- `fetchProductIncrementView` пока остаётся в `catalog/detail/[id]/action.ts` с `tags` и `revalidate: 60`; вопрос кэширования побочного эффекта открыт.
- Мутации отзывов и вопросов не переносим до миграции `reviews`/`questions`.
- Общие типы в один файл не выносим; оставляем текущие определения, удаляем только реальные дубли.
- Разбор cookie `recent_items`/`basket_items`/`favorites_items` в общий helper не выносим.

## 7. Порядок миграции страницы

Делать по одной странице за шаг, не смешивая с другими изменениями.

1. **Инвентаризация.** Выписать все блоки страницы и все запросы из `page.tsx`/`action.ts`.
2. **Дедупликация.** Найти общие endpoints и заменить дубли на функции из `src/app/action.ts` (или подготовить их перенос).
3. **Разделение страницы.** Вынести каждый независимый блок в отдельный серверный компонент.
4. **`Suspense`.** Каждый блок обернуть в свой `<Suspense>` со скелетоном.
5. **Runtime-данные.** Перенести чтение `params` / `searchParams` / `cookies` в соответствующие блоки; `page.tsx` сделать синхронным.
6. **Презентация.** Убрать из презентационных компонентов запросы и вычисление текстов, передать готовые простые пропсы.
7. **Проверка.** Убрать `instant = false`, пройтись по dev-overlay, запустить `npx eslint <файл>` и `npx tsc --noEmit`.
8. **Проверка результата.** Сверить по логам бэкенда, что одинаковые запросы не уходят дублями; проверить поток HTML, отсутствие CLS, отображение для ботов.

### Ориентир по сложности

Начинать с простых страниц, где один-два блока и нет сложных фильтров:

1. простые: `services/contacts`, `recent`, `favorites`, `orders`, `user-reviews`, `brands/[brand_name]`;
2. средние: `orders/[id]`, `reviews/[product_id]`, `questions/[product_id]`, `profile`, `profile/settings`;
3. сложные: `basket`, `checkout`, `catalog`, страницы с формами и фильтрами.

Сложность определять по количеству независимых блоков и источников runtime-данных (`cookies`, `searchParams`, формы), а не по размеру файла.

## 8. Чек-лист перед сдачей страницы

- [ ] `page.tsx` не ждёт данные и не читает `cookies`/`headers`/`params`/`searchParams`.
- [ ] Каждый независимый блок в своём `<Suspense>`; нет одного общего `Suspense` на все данные.
- [ ] У видимых блоков есть скелетоны/зарезервированная высота; `fallback={null}` только для невизуального (в карточке товара это пока отложенное исключение).
- [ ] Внутри блока независимые запросы идут параллельно.
- [ ] Тексты, склонения и пустые состояния готовит серверный блок, а не презентационный компонент.
- [ ] Пропсы простые и обязательные, без `params?` и `|| ""`.
- [ ] Нет раннего `return`.
- [ ] Ошибки не превращаются молча в пустой список без осознанного решения.
- [ ] Нет дублирующих `fetchService.get` для endpoint, который уже есть в общей функции.
- [ ] У одинаковых запросов одинаковые `url`, `params`, `tags`, `revalidate`.
- [ ] `instant = false` убран, dev-overlay проверен.
- [ ] `npx eslint <файл>` и `npx tsc --noEmit` проходят.
