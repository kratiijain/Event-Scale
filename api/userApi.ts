// src/api/userApi.ts
import api from './api';

export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
}

export const getUsers = async (): Promise<User[]> => {
  const { data } = await api.get<User[]>('/users');
  return data;
};

export const getUserById = async (id: number): Promise<User> => {
  const { data } = await api.get<User>(`/users/${id}`);
  return data;
};

/** GET users list */
export const getUserList = async (): Promise<User[]> => {
  const response = await api.get<User[]>("/users");
  return response.data;
};



