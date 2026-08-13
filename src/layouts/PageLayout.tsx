import { useEffect } from 'react';

import { useWindowWidth } from '@/lib/hooks/useWindowWidth';
import { AppRoute } from '@/enums';
import { useCatalogStore, useProductStore } from '@/store';
import { Loader } from '@/components/Loader';
import { Banner } from '@/components/Banner';
import { Catalog } from '@/components/Catalog';
import { BreadCrumbs } from '@/components/BreadCrumbs';
import { Sort } from '@/features/products/Sort';
import { Filters } from '@/features/products/Filters';
import { useShallow } from 'zustand/react/shallow';

export const PageLayout = () => {
  const { modelsView, loading, error, isNew } = useProductStore();
  const { setTotalPages } = useCatalogStore();
  const { isTablet } = useWindowWidth();
  const fetchProductModels = useProductStore((state) => state.fetchProductModels);

const filters = useCatalogStore(useShallow((state) => ({
        page: state.page,
        sortBy: state.sortBy,
        selectedCategories: state.selectedCategories,
        selectedCollections: state.selectedCollections,
        selectedMaterials: state.selectedMaterials,
        priceRange: state.priceRange,
   })));

  const catalogItems = modelsView.content;

  useEffect(() => {
    setTotalPages(modelsView.page.totalPages);
  }, [modelsView.page.totalPages, setTotalPages]);

  useEffect(() => {
    fetchProductModels();
  }, [fetchProductModels, filters, isNew])

  if (loading && catalogItems.length === 0) return <Loader />;
  if (error) return <div className="text-center py-20 text-error">{error}</div>;

  const isEmpty = !loading && catalogItems.length === 0;

  return (
    <>
      <Banner />
      <div className="container py-3">
        <BreadCrumbs items={[{ label: 'Головна', href: AppRoute.ROOT }, { label: 'Каталог' }]} />
      </div>
      <div className='container'>
          {isTablet? (
          <div>
            <div className='flex mb-10 mt-5'>
              <Filters/>
              <Sort/>
            </div>
            <div className='w-full'>
            {isEmpty ? (
                <div>Товарів не знайдено</div>
            ) : (
              <Catalog data={catalogItems} loading={loading} page={modelsView.page} />
            )}
            </div>
          </div>) : (
          <div className='flex flex-col lg:grid lg:grid-cols-[0.2fr_1fr] gap-4'>
            <div className="w-full lg:block">
              <Filters/>
            </div>
              <div className="w-full flex flex-col gap-4">
                <Sort/>
                {isEmpty ? (
                    <div>Товарів не знайдено</div>
                ) : (
                  <Catalog data={catalogItems} loading={loading} page={modelsView.page} />
                )}
              </div>
          </div>
          )}
      </div>
    </>
  );
};
