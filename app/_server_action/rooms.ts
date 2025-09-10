"use server";

import api from "@/lib/axios";
import { Room, CreateRoomData, RoomsResponse } from "@/lib/types/room";

export async function getRooms(
  accessToken: string,
  page: number = 1,
  limit: number = 10
): Promise<RoomsResponse> {
  try {
    const response = await api.get(`/rooms?page=${page}&limit=${limit}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Failed to fetch rooms");
  }
}

export async function getRoomById(
  id: string,
  accessToken: string
): Promise<Room> {
  try {
    const response = await api.get(`/rooms/${id}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Failed to fetch room");
  }
}

export async function createRoom(
  data: CreateRoomData,
  accessToken: string
): Promise<Room> {
  try {
    const response = await api.post("/rooms", data, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Failed to create room");
  }
}
