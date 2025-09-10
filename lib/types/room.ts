export interface Room {
  _id: string;
  type: "channel" | "direct";
  name: string;
  isPrivate: boolean;
  createdBy: string;
  membersCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRoomData {
  type: "channel" | "direct";
  name: string;
  isPrivate: boolean;
}

export interface RoomsResponse {
  rooms: Room[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
