import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

import { AppRoute } from '@/enums';
import { IProductModelListItem } from '@/types/';
import { Card, CardContent, CardFooter } from './ui';

interface ModelCardProps {
  model: IProductModelListItem;
  size?: 'small' | 'medium' | 'large';
  className?: string;
}

export const ModelCard = ({ model, size = 'small', className }: ModelCardProps) => {
  const isLarge = size === 'large';
  const isMedium = size === 'medium';
  const mainImage = model.images.find((image) => image.isMainImage) ?? model.images[0];

  return (
    <Card
      className={cn(
        'group relative overflow-hidden flex flex-col justify-between transition-all',
        isLarge
          ? 'w-full h-[399px] lg:w-full sm:w-full lg:h-[828px] sm:h-[426px]'
          : isMedium
            ? 'lg:w-full w-full lg:h-[438px] h-[262px]'
            : 'lg:w-full w-full lg:h-[297px] h-[266px]',
        className,
      )}
    >
      <CardContent
        className={cn(
          'cursor-pointer flex flex-col items-center justify-end gap-2.5 relative flex-1 shrink-0 mb-3 overflow-hidden border-0 w-full bg-cover bg-center ',
          isLarge
            ? 'lg:h-[593px] h-[383px]'
            : isMedium
              ? 'lg:h-[400px] h-[244px]'
              : 'lg:h-[276px] h-[244px]',
        )}
      >
        <div className="absolute inset-0 bg-black/20 opacity-0 lg:group-hover:opacity-100 transition-opacity duration-300 z-2" />

        {mainImage && (
          <img
            src={mainImage.url}
            alt={model.name}
            className="object-cover w-full h-full"
          />
        )}

        <Link
          to={AppRoute.PRODUCT.replace(':id', model.modelSku)
            .replace(':category', model.categoryName)
            .replace(':collection', model.collectionName)
            .replace(':title', model.name)}
          className="absolute bottom-2 z-5 xl:bottom-5 xl:opacity-0 xl:group-hover:opacity-100 xl:transition-all xl:duration-300"
        >
          <button className="btn-buy">Купити</button>
        </Link>
      </CardContent>

      <CardFooter className="items-center justify-between ">
        <div className="flex justify-between font-medium text-brown-dark ">
          <span>{model.name}</span>
        </div>

        <div className="text-right lg:text-text text-mobile text-brown-dark">
          {model.priceFrom === model.priceTo ? (
            <div>{model.priceFrom}&nbsp;грн</div>
          ) : (
            <div>від {model.priceFrom}&nbsp;грн</div>
          )}
        </div>
      </CardFooter>
    </Card>
  );
};
