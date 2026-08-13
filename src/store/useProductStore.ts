import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

import { LocalStorage } from '@/enums';
import { IFilterParams , IProductItem } from '@/types/';
import { localStorageService } from '@/api';
import { IProducts } from '@/types/products';
import { IProductModelListItem, IProductModelsPage } from '@/types/productModel';

import { useCatalogStore } from './useCatalogStore';
import { getAllProducts, getAllProductModels } from '@/services';

const MODELS_PAGE_SIZE = 12;

interface ProductState {
  products: IProducts;
  allProducts: IProducts;
  collectionProducts: IProductItem[];
  productModels: IProductModelListItem[];
  modelsLoaded: boolean;
  modelsView: IProductModelsPage;
  favorites: number[];
  scales: number[];
  selectedProduct: null | IProductItem,
  loading: boolean;
  hasFetched: boolean;
  isNew: boolean;
  error: string | null;

  getProductById: (id: number) => IProductItem | undefined;
  setIsNew: (value: boolean) => void;
  setProducts: (products: IProducts) => void;
  setCollectionProducts: (collectionProducts: IProductItem[]) => void;
  setAllProducts: (products: IProducts) => void;
  setSelectedProduct: (product: IProductItem) => void;
  filterByCategory: (category: string) => IProductItem[];
  setFavorites: (id: number) => void;
  setScale : (id:number) => void;
  setLoading: (value: boolean) => void;
  setHasFetched: (value: boolean) => void;
  fetchProducts: (signal: AbortSignal) => Promise<void>;
  fetchProductModels: () => Promise<void>;
  addProductsToAll: (newProducts: IProductItem[]) => void;
}

export const useProductStore = create<ProductState>()(devtools((set, get) => ({

  products: {
    content: [],
    page: { size: 0, number: 0, totalElements: 0, totalPages: 0 }
  },
  allProducts: {
    content: [],
    page: { size: 0, number: 0, totalElements: 0, totalPages: 0 }
  },
  collectionProducts: [],
  productModels: [],
  modelsLoaded: false,
  modelsView: {
    content: [],
    page: { size: 0, number: 0, totalElements: 0, totalPages: 0 }
  },
  favorites: localStorageService.getItem<number[]>(LocalStorage.FAVORITE_PRODUCTS) ?? [],
  scales: localStorageService.getItem<number[]>(LocalStorage.SCALES_PRODUCTS) ?? [],
  selectedProduct: null,
  loading: false,
  hasFetched: false,
  error: null,
  isNew: false,

  setIsNew: (value) => set({ isNew: value }),
  setHasFetched: (value) => set({ hasFetched: value }),
  setProducts: (products) => {set({ products });
},
  setCollectionProducts: (collectionProducts) => set({ collectionProducts }),
  setAllProducts: (allProducts) => set({ allProducts }),
  setSelectedProduct: (selectedProduct) => set({ selectedProduct }),

  getProductById: (id) => get().allProducts.content.find((product) => product.id === id),

  filterByCategory: (category) => get().products.content.filter((p) => p.categoryName === category),

  setFavorites: (id) => {
    const { favorites } = get();
    const updated = favorites.includes(id)
      ? favorites.filter((item) => item !== id)
      : [...favorites, id];

    set({ favorites: updated });
    localStorageService.setItem(LocalStorage.FAVORITE_PRODUCTS, updated);
  },

  setScale : (id) => {
    const {scales} = get();
    const updated = scales.includes(id)
      ? scales.filter((item) => item !== id)
      : [...scales, id];

    set({scales : updated});
    localStorageService.setItem(LocalStorage.SCALES_PRODUCTS, updated);
  },

  setLoading: (value) => set({ loading: value }),

  addProductsToAll: (newProducts) => {
    const { allProducts } = get();
    const mergedMap = new Map([
      ...allProducts.content.map(p => [p.id, p] as [number, IProductItem]),
      ...newProducts.map(p => [p.id, p] as [number, IProductItem])
    ]);

    set({
      allProducts: {
        ...allProducts,
        content: Array.from(mergedMap.values())
      }
    });
  },

  fetchProducts: async (signal: AbortSignal) => {
    const { 
      page, sortBy, selectedCategories, selectedCollections, 
      selectedMaterials, priceRange 
    } = useCatalogStore.getState(); 

    try {
      set({ loading: true, error: null });
      
      if (priceRange[0] === 0 && priceRange[1] === 0) {
        console.warn("Запит скасовано: ціни ще не завантажені");
        return;
      }

      const filters: IFilterParams = {
        page: page - 1, 
        size: 12, 
        sortBy: sortBy,
        categories: selectedCategories,
        collections: selectedCollections,
        materials: selectedMaterials,
        minPrice: priceRange[0],
        maxPrice: priceRange[1],
      };

      const res = await getAllProducts(filters, signal); 
      
      set((state) => {
        const mergedMap = new Map([
          ...state.allProducts.content.map(p => [p.id, p] as [number, IProductItem]),
          ...res.content.map(p => [p.id, p] as [number, IProductItem])
        ]);

        return {
          products: res,
          allProducts: {
            ...state.allProducts,
            content: Array.from(mergedMap.values())
          },
          loading: false
        };
      });

    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        set({ error: (err as Error).message, loading: false });
      } else {
        set({ loading: false });
      }
    }
  },

  // Каталог тепер працює зі згрупованими моделями (GET /api/products/models):
  // бекенд поки не приймає фільтри/сортування для цього ендпоінта, тож при
  // ~22 моделях фільтруємо, сортуємо і пагінуємо весь набір на фронті.
  fetchProductModels: async () => {
    const { page, sortBy, selectedCategories, selectedCollections, priceRange } =
      useCatalogStore.getState();
    const { isNew, productModels, modelsLoaded } = get();

    try {
      set({ loading: true, error: null });

      let all = productModels;
      if (!modelsLoaded) {
        all = await getAllProductModels();
        set({ productModels: all, modelsLoaded: true });
      }

      let filtered = all;

      if (isNew) {
        filtered = filtered.filter((model) => model.isNew);
      }
      if (selectedCategories.length > 0) {
        filtered = filtered.filter((model) => selectedCategories.includes(model.categoryName));
      }
      if (selectedCollections.length > 0) {
        filtered = filtered.filter((model) => selectedCollections.includes(model.collectionName));
      }
      filtered = filtered.filter(
        (model) => model.priceFrom <= priceRange[1] && model.priceTo >= priceRange[0],
      );

      const sorted = [...filtered];
      if (sortBy === 'asc') {
        sorted.sort((a, b) => a.priceFrom - b.priceFrom);
      } else if (sortBy === 'desc') {
        sorted.sort((a, b) => b.priceFrom - a.priceFrom);
      } else if (sortBy === 'name') {
        sorted.sort((a, b) => a.name.localeCompare(b.name, 'uk'));
      }

      const totalElements = sorted.length;
      const totalPages = Math.max(1, Math.ceil(totalElements / MODELS_PAGE_SIZE));
      const currentPage = Math.min(Math.max(page, 1), totalPages);
      const start = (currentPage - 1) * MODELS_PAGE_SIZE;

      set({
        modelsView: {
          content: sorted.slice(start, start + MODELS_PAGE_SIZE),
          page: { size: MODELS_PAGE_SIZE, number: currentPage - 1, totalElements, totalPages },
        },
        loading: false,
      });
    } catch (err) {
      set({ error: (err as Error).message, loading: false });
    }
  },
})))