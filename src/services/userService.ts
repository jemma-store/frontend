import { request } from '@/api/requestService';
import { ApiEndpoint, HttpMethod } from '@/enums';
import { IUserItem } from '@/types/';

const getAllUsers = async (): Promise<IUserItem[]> => {
  const data = await request({
    url: ApiEndpoint.USERS,
    method: HttpMethod.GET,
  });

  return data;
};

const getUserByToken = async (): Promise<IUserItem> => {
  const data = await request({
    url: ApiEndpoint.USER,
    method: HttpMethod.GET,
  });

  return data;
};

const updateUser = async (
  data: Partial<IUserItem>
): Promise<IUserItem> => {
  const response = await request({
    url: ApiEndpoint.USER_UPDATE,
    method: HttpMethod.PUT,
    data: data,
  });

  return response;
};

const updateUserId = async (
  userId: number,
  data: Partial<IUserItem>
): Promise<IUserItem> => {
  const response = await request({
    url: `${ApiEndpoint.USER_UPDATE_ID}/${userId}`,
    method: HttpMethod.PUT,
    data: data,
  });
  return response;
};

export {
  getAllUsers,
  getUserByToken,
  updateUser,
  updateUserId
}