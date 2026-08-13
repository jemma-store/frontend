import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';

import { AppRoute } from '@/enums';
import { getCollectionByName, getProductModelBySku } from '@/services';
import { setQueryParams } from '@/utils/urlParams';
import { getDefaultVariant, findVariantBySize, toProductItem } from '@/utils/productModel';
import { useCatalogStore, useProductStore } from '@/store';
import { Loader } from '@/components/Loader';
import { BreadCrumbs } from '@/components/BreadCrumbs';
import { Info } from '@/features/singleProduct/Info';
import { AlsoBuy } from '@/features/singleProduct/AlsoBuy';
import { useWindowWidth } from '@/lib/hooks/useWindowWidth';
import { IProductModelDetail } from '@/types/';

import { StaticProductGallery } from '@/features/singleProduct/StaticProductGallery';
import { MobileProductSwiper } from '@/features/singleProduct/MobileProductSwiper';
import { ProductHeaderMobile } from '@/features/singleProduct/ProductHeaderMobile';
import { ProductMobilePriceDetails } from '@/features/singleProduct/ProductMobilePriceDetails';

export const SingleProduct = () => {
  const {isDesktop, isTablet} = useWindowWidth();
  const { id: modelSku, category, collection, title } = useParams();
  const { page, sortBy, priceRange, setCategory } = useCatalogStore();
  const { loading, setLoading, setCollectionProducts } = useProductStore();

  const [model, setModel] = useState<IProductModelDetail | null>(null);
  const [activeSize, setActiveSize] = useState<number | null>(null);

  useEffect(() => {
    if (!modelSku) return;

    const loadProduct = async () => {
      setLoading(true);
      setModel(null);

      try {
        const fetched = await getProductModelBySku(modelSku);
        const currentCategory = useCatalogStore.getState().category;

        if (fetched.categoryName !== currentCategory) {
          setCategory(fetched.categoryName);
        }

        setModel(fetched);
        setActiveSize(getDefaultVariant(fetched)?.size ?? null);
      } catch (error) {
        console.error('Помилка завантаження товару', error);
      } finally {
        setLoading(false);
      }

      if (collection !== null && collection !== undefined) {
        const collectionProducts = await getCollectionByName(collection);
        setCollectionProducts(collectionProducts.products);
      }
    };

    loadProduct();
  }, [modelSku]);

  const activeVariant = useMemo(() => {
    if (!model) return null;
    if (activeSize === null) return getDefaultVariant(model);
    return findVariantBySize(model, activeSize) ?? getDefaultVariant(model);
  }, [model, activeSize]);

  const selectedProduct = useMemo(() => {
    if (!model || !activeVariant) return null;
    return toProductItem(model, activeVariant);
  }, [model, activeVariant]);

  if (loading) return <Loader />;
  if (!model || !selectedProduct) return <div className="container py-10">Товар не знайдено</div>;

  return (
    <div className="mt-[100px] md:mt-[60px] xl:mt-[100px]">
      <div className="container mb-5 mx-auto md:mb-0 md:py-10 xl:py-10 ">
        <BreadCrumbs
          items={[
            { label: 'Головна', href: AppRoute.ROOT },
            {
              label: category?.toString() || '',
              href: `${AppRoute.PRODUCTS}${setQueryParams({
                page,
                sortBy,
                categories: [category] as string[],
                minPrice: priceRange[0],
                maxPrice: priceRange[1],
              })}`,
            },
            { label: title?.toString() + ` "${collection}"` || '' },
          ]}
        />
      </div>

      <div className="container mx-auto pb-[var(--section-indent)]">

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:mb-20 xl:gap-20 ">

          {isTablet || isDesktop? (
            <StaticProductGallery product={selectedProduct} />
          ) : (
            <>
              <ProductHeaderMobile product={selectedProduct}/>
              <MobileProductSwiper product={selectedProduct}/>
              <ProductMobilePriceDetails
                product={selectedProduct}
                variants={model.variants}
                activeSize={activeSize}
                onSelectSize={setActiveSize}
              />
            </>
          )}

          <Info
            product={selectedProduct}
            variants={model.variants}
            activeSize={activeSize}
            onSelectSize={setActiveSize}
          />
        </div>

        <AlsoBuy id={selectedProduct.id} />
      </div>
    </div>
  );
};
