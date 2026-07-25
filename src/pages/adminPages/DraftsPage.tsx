import { useEffect, useState } from "react"
import { NavLink, Link, useSearchParams } from "react-router-dom"
import { AppRoute } from "@/enums"
import SearchIcon from "@/admin-panel/icons/SearchIcon"
import { SelectDropdown } from "@/admin-panel/components/SelectDropdown"
import { Pagination } from "@/features/products/Pagination"
import { getQueryParams, setQueryParams } from '@/utils/urlParams';
import { FILTER_BY_COLLECTION, FILTER_BY_CATEGORY } from "@/admin-panel/constants/filterByDate"
import { getDraftService } from "@/admin-panel/services/DraftsServices"
import { AdminProductCard } from "@/admin-panel/features/products/AdminProductCard" 

import { CloseBtnX } from "@/components/ui/CloseBtnX"

interface PaginationData {
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export const DraftsPage = () => {
    const [category, setCategory] = useState("")
    const [collection, setCollection] = useState("")
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(0);
    const [pagination, setPagination] = useState<PaginationData>({
        number: 0,
        size: 12,
        totalElements: 0,
        totalPages: 0
    });
    const [drafts, setDrafts] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchParams, setSearchParams] = useSearchParams();

    const hasActiveFilters = Boolean(searchQuery || category || collection);

    const resetFilters = () => {
        setSearchQuery("");
        setCategory("");
        setCollection("");
        setCurrentPage(0);
        setSearchParams(setQueryParams({ ...getQueryParams(searchParams), page: 1 }));
    };

    const handlePageChange = (clickedPage: number) => {
        const backendPage = clickedPage - 1;
        setCurrentPage(backendPage);
        setSearchParams(
            setQueryParams({
                ...getQueryParams(searchParams),
                page: clickedPage,
            }),
        );
    };

    useEffect(() => {
        setCurrentPage(0);
    }, [searchQuery, category, collection]);

    useEffect(() => {
        setIsLoading(true); 

        const timerId = setTimeout(async () => {
            try {
                const data = await getDraftService({
                    page: currentPage,
                    pageSize: 12,
                    query: searchQuery,
                    categories: category ? [category] : [],
                    collections: collection ? [collection] : [],
                });

                setDrafts(data?.content || []);
                setPagination(data?.page ?? { number: 0, size: 12, totalElements: 0, totalPages: 0 });
            } catch (error) {
                console.error("Помилка завантаження чернеток", error);
                setDrafts([]);
                setPagination({ number: 0, size: 12, totalElements: 0, totalPages: 0 });
            } finally {
                setIsLoading(false);
            }
        }, 500);

        return () => clearTimeout(timerId);
    }, [searchQuery, category, collection, currentPage]);

    return (
        <div className="pl-5 pr-15">
            <div className="flex justify-between ">
                <div className="flex gap-2">
                    <NavLink 
                        className={({ isActive }) => `pr-19 text-[24px] leading-[130%] text-[#1D110A] border-[#5B242A] ${isActive ? "border-b-2" : ""}`} 
                        to={AppRoute.ADMIN_PRODUCTS}>
                            Товари
                    </NavLink>
                    <NavLink 
                        className={({ isActive }) => `pr-19 text-[24px] leading-[130%] text-[#1D110A] border-[#5B242A]  ${isActive ? "border-b-2" : ""}`}  
                        to={AppRoute.ADMIN_DRAFTS}>
                            Чернетки
                    </NavLink>
                </div>
                <Link 
                    to={AppRoute.ADMIN_ADD_NEW_PRODUCT}
                    className="text-[20px] text-white bg-[#5B242A] px-[50px] py-2.5 cursor-pointer"
                >
                    Додати товар
                </Link>
            </div>
            
            <div className="flex items-center justify-between gap-40 pt-5 pb-12 w-full">
                <div className="relative flex-3">
                    <div className="absolute top-1/2 -translate-y-1/2 left-3">
                        <SearchIcon/>
                    </div>
                    <input
                        type="text" 
                        className="flex items-center gap-3 text-[#727272] bg-white py-3 pl-11 w-4/7 focus:outline-none" 
                        placeholder="Пошук товарів"
                        onChange={(e) => setSearchQuery(e.target.value)}
                        value={searchQuery}
                    />
                </div>
                <div className="flex flex-2 gap-5 items-center">
                    {hasActiveFilters && (
                        <button 
                            className="flex items-center border-1  px-5 py-2.5 gap-1.5 whitespace-nowrap cursor-pointer"
                            onClick={resetFilters}
                        >
                            <div><CloseBtnX/></div>
                            <div>Скинути фільтри</div>
                        </button>
                    )}
                    <div className="w-full">
                        <SelectDropdown
                            value={category}
                            placeholder="Категорія"
                            options={FILTER_BY_CATEGORY}
                            onChange={setCategory}
                        />
                    </div>
                    <div className="w-full">
                        <SelectDropdown
                            value={collection}
                            placeholder="Колекція"
                            options={FILTER_BY_COLLECTION}
                            onChange={setCollection}
                        />  
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-15 pb-14">
                {isLoading ? (
                    <div className="col-span-3 text-center py-20 text-xl text-[#727272]">
                         Завантаження... ⏳
                    </div>
                ) : drafts.length > 0 ? (
                    drafts.map((item: any) => (
                        <AdminProductCard
                            key={item.id}
                            product={item}
                            modalIsOpen={false}
                            onDeleteCard={() => console.log("Видалення чернетки", item.id)}
                            onEditCard={() => console.log("Редагування чернетки", item.id)}
                        />
                    ))
                ) : (
                    <div className="col-span-3 text-center py-20 text-xl text-[#727272]">
                         За вашим запитом чернеток не знайдено 
                    </div>
                )}
            </div>

            <Pagination
                totalPages={pagination.totalPages}
                currentPage={currentPage + 1}
                onChange={handlePageChange}
            />
        </div>
    )
}