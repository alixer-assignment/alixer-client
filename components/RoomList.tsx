"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, MessageSquare, Users, Lock, Hash } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/lib/hooks/useAuth";
import { getRooms, createRoom } from "@/app/_server_action/rooms";
import { Room } from "@/lib/types/room";

const createRoomSchema = z.object({
  name: z.string().min(1, "Room name is required").max(50, "Room name must be less than 50 characters"),
  type: z.enum(["channel", "direct"], {
    required_error: "Please select a room type",
  }),
  isPrivate: z.boolean(),
});

type CreateRoomFormData = z.infer<typeof createRoomSchema>;

interface RoomListProps {
  onRoomSelect?: (roomId: string) => void;
  selectedRoomId?: string;
}

export default function RoomList({ onRoomSelect, selectedRoomId }: RoomListProps) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const router = useRouter();
  const { accessToken, isHydrated } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<CreateRoomFormData>({
    resolver: zodResolver(createRoomSchema),
    defaultValues: {
      type: "channel",
      isPrivate: false,
    },
  });

  const roomType = watch("type");

  // Fetch rooms on component mount
  useEffect(() => {
    if (!isHydrated || !accessToken) return;

    const fetchRooms = async () => {
      try {
        setIsLoading(true);
        setError("");
        const response = await getRooms(accessToken, 1, 10);
        setRooms(response.rooms || []);
      } catch (err: any) {
        setError(err.message || "Failed to fetch rooms");
      } finally {
        setIsLoading(false);
      }
    };

    fetchRooms();
  }, [isHydrated, accessToken]);

  const handleRoomClick = (roomId: string) => {
    if (onRoomSelect) {
      onRoomSelect(roomId);
    } else {
      router.push(`/app/rooms/${roomId}`);
    }
  };

  const onSubmit = async (data: CreateRoomFormData) => {
    if (!accessToken) return;

    try {
      setIsCreating(true);
      setError("");
      
      const newRoom = await createRoom(
        {
          name: data.name,
          type: data.type,
          isPrivate: data.isPrivate,
        },
        accessToken
      );

      // Add the new room to the list
      setRooms(prev => [newRoom, ...prev]);
      
      // Close modal and reset form
      setIsCreateModalOpen(false);
      reset();
      
      // Navigate to the new room
      handleRoomClick(newRoom._id);
    } catch (err: any) {
      setError(err.message || "Failed to create room");
    } finally {
      setIsCreating(false);
    }
  };

  const getRoomIcon = (type: string, isPrivate: boolean) => {
    if (type === "direct") {
      return <MessageSquare className="h-4 w-4" />;
    }
    return isPrivate ? <Lock className="h-4 w-4" /> : <Hash className="h-4 w-4" />;
  };

  const getRoomTypeLabel = (type: string, isPrivate: boolean) => {
    if (type === "direct") return "Direct Message";
    return isPrivate ? "Private Channel" : "Public Channel";
  };

  if (!isHydrated) {
    return (
      <div className="p-4">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-slate-200 rounded w-3/4"></div>
          <div className="h-4 bg-slate-200 rounded w-1/2"></div>
          <div className="h-4 bg-slate-200 rounded w-2/3"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-900">Rooms</h2>
          <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                New Room
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Create New Room</DialogTitle>
                <DialogDescription>
                  Create a new channel or direct message room.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm">
                    {error}
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="name">Room Name</Label>
                  <Input
                    id="name"
                    {...register("name")}
                    placeholder="Enter room name"
                  />
                  {errors.name && (
                    <p className="text-sm text-red-600">{errors.name.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="type">Room Type</Label>
                  <Select
                    value={roomType}
                    onValueChange={(value) => setValue("type", value as "channel" | "direct")}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select room type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="channel">Channel</SelectItem>
                      <SelectItem value="direct">Direct Message</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.type && (
                    <p className="text-sm text-red-600">{errors.type.message}</p>
                  )}
                </div>

                {roomType === "channel" && (
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="isPrivate"
                      {...register("isPrivate")}
                      className="rounded border-slate-300"
                    />
                    <Label htmlFor="isPrivate" className="text-sm">
                      Private room (invite only)
                    </Label>
                  </div>
                )}

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsCreateModalOpen(false);
                      reset();
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isCreating}>
                    {isCreating ? "Creating..." : "Create Room"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Room List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="p-4">
            <div className="animate-pulse space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center space-x-3 p-3">
                  <div className="h-4 w-4 bg-slate-200 rounded"></div>
                  <div className="flex-1 space-y-1">
                    <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                    <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="p-4">
            <div className="text-center text-red-600">
              <p className="text-sm">{error}</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => {
                  if (accessToken) {
                    const fetchRooms = async () => {
                      try {
                        setIsLoading(true);
                        setError("");
                        const response = await getRooms(accessToken, 1, 10);
                        setRooms(response.rooms || []);
                      } catch (err: any) {
                        setError(err.message || "Failed to fetch rooms");
                      } finally {
                        setIsLoading(false);
                      }
                    };
                    fetchRooms();
                  }
                }}
              >
                Retry
              </Button>
            </div>
          </div>
        ) : rooms.length === 0 ? (
          <div className="p-4 text-center text-slate-500">
            <Users className="h-12 w-12 mx-auto mb-3 text-slate-300" />
            <p className="text-sm">No rooms yet</p>
            <p className="text-xs text-slate-400">Create your first room to get started</p>
          </div>
        ) : (
          <div className="p-2">
            {rooms.map((room) => (
              <div
                key={room._id}
                onClick={() => handleRoomClick(room._id)}
                className={`group flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-colors hover:bg-slate-50 ${
                  selectedRoomId === room._id ? "bg-slate-100 border border-slate-200" : ""
                }`}
              >
                <div className="flex-shrink-0 text-slate-500 group-hover:text-slate-700">
                  {getRoomIcon(room.type, room.isPrivate)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {room.name}
                    </p>
                    {room.membersCount > 0 && (
                      <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
                        {room.membersCount}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 truncate">
                    {getRoomTypeLabel(room.type, room.isPrivate)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
