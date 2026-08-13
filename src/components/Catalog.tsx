import { FC } from 'react';

import { IProductModelListItem } from '@/types/';
import { Pagination } from '@/features/products/Pagination';
import { ModelCard } from './ModelCard';
import { CardSkeleton } from './CardSkeleton';
import { useCatalogStore } from '@/store';
import { useSearchParams } from 'react-router-dom';

interface ICatalogProps {
  data: IProductModelListItem[];
  loading: boolean;
  page: { number: number; totalPages: number };
}

export const Catalog: FC<ICatalogProps> = ({ data, loading, page: pageInfo }) => {
  const { setPage } = useCatalogStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const handlePageChange = (clickedPage: number) => {
      setPage(clickedPage);
      const params = new URLSearchParams(searchParams);
      params.set('page', clickedPage.toString());
      setSearchParams(params);
  };

  return (
    <>
      <div
        className='grid grid-cols-2 gap-3 md:grid md:grid-cols-4 md:gap-5 xl:grid xl:grid-cols-4 '
      >
        {loading
          ? Array.from({ length: 12 }).map((_, index) => (
              <CardSkeleton key={index} size="small" className="col-span-1 row-span-1" />
            ))
          : data.map((model) => (
              <ModelCard
                key={model.modelSku}
                model={model}
                size="small"
                className="col-span-1 row-span-1"
              />
            ))}
      </div>

      <Pagination
        totalPages={pageInfo.totalPages}
        currentPage={pageInfo.number + 1}
        onChange={handlePageChange}
      />
    </>
  );
};
