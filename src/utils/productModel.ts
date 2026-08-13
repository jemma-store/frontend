import { IProductItem, IProductModelDetail, IProductVariant } from '@/types/';

export const getDefaultVariant = (model: IProductModelDetail): IProductVariant | null =>
  model.variants[0] ?? null;

export const findVariantBySize = (
  model: IProductModelDetail,
  size: number,
): IProductVariant | null => model.variants.find((variant) => variant.size === size) ?? null;

export const toProductItem = (
  model: IProductModelDetail,
  variant: IProductVariant,
): IProductItem => ({
  id: variant.id,
  name: model.name,
  productSizes: model.variants.map((v) => v.size),
  price: variant.price,
  isNew: model.isNew,
  quantity: variant.quantity,
  status: '',
  sku: variant.sku,
  images: model.images,
  categoryName: model.categoryName,
  collectionName: model.collectionName,
  description: model.description && {
    ...model.description,
    characteristic: {
      ...model.description.characteristic,
      averageWeight: variant.averageWeight,
    },
  },
});
