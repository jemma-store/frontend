import axiosInstance from "@/api/axiosInstance";
import { ProductPayload } from "@/utils/prepareProductPayload";

export interface GetDraftsParams {
    page: number;
    pageSize: number;
    query?: string;
    categories?: string[];
    collections?: string[];
}

export const getDraftService = async (params: GetDraftsParams) => {
    try {
        const response = await axiosInstance.get("/api/admin/products/drafts", {
            params: params,
            paramsSerializer: {
                indexes: null,
            },
        });
        return response.data;
    } catch (error) {
        console.error(error);
        throw error;
    }
}

export const saveAsDraftService = async (id: number, payload: ProductPayload) => {
    try {
        const response = await axiosInstance.put(`/api/admin/products/${id}`, payload);
        return response.data;
    } catch (error) {
        console.log("Не вдалося зберегти чернетку : ", error);
        throw error;
    }
}