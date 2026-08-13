import { IPriceItem } from "./price";
import { IProductItem } from "./product";

export interface IProductModelImage {
  url: string;
  isMainImage: boolean;
}

export interface IProductModelListItem {
  modelSku: string;
  name: string;
  categoryName: string;
  collectionName: string;
  isNew: boolean;
  priceFrom: number;
  priceTo: number;
  variantCount: number;
  images: IProductModelImage[];
}

export interface IProductModelsPage {
  content: IProductModelListItem[];
  page: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
}

export interface IProductVariant {
  id: number;
  sku: string;
  size: number;
  price: IPriceItem;
  quantity: number;
  averageWeight: number;
}

export interface IProductModelDetail {
  modelSku: string;
  name: string;
  categoryName: string;
  collectionName: string;
  isNew: boolean;
  images: IProductModelImage[];
  description?: IProductItem['description'];
  variants: IProductVariant[];
}
