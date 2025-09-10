"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/store/auth";
import { getRooms } from "@/app/_server_action/rooms";
import { Room } from "@/lib/types/room";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  MessageSquare, 
  Hash, 
  Lock, 
  Plus, 
  LogOut,
  User,
  Settings
} from "lucide-react";

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ isOpen = true, onClose }: SidebarProps) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, logout } = useAuthStore();
  const pathname = usePathname();

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const response = await getRooms(user?.accessToken || "", 1, 20);
        setRooms(response.rooms);
      } catch (error) {
        console.error("Failed to fetch rooms:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.accessToken) {
      fetchRooms();
    }
  }, [user?.accessToken]);

  const getRoomIcon = (room: Room) => {
    if (room.type === "direct") {
      return <MessageSquare className="h-4 w-4" />;
    }
    return room.isPrivate ? <Lock className="h-4 w-4" /> : <Hash className="h-4 w-4" />;
  };

  const getRoomName = (room: Room) => {
    if (room.type === "direct") {
      return room.name;
    }
    return room.isPrivate ? `🔒 ${room.name}` : `# ${room.name}`;
  };

  const isActiveRoom = (roomId: string) => {
    return pathname === `/app/rooms/${roomId}`;
  };

  return (
    <div className={`h-full bg-white border-r border-slate-200 flex flex-col ${!isOpen ? 'hidden lg:flex' : ''}`}>
      {/* Header */}
      <div className="p-4 border-b border-slate-200">
        <div className="flex items-center justify-between">
          {/* <h1 className="text-xl font-bold text-slate-900">Alixer Chat</h1> */}
          {onClose && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="lg:hidden"
            >
              ×
            </Button>
          )}
        </div>
      </div>

      {/* Rooms List */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-600 uppercase tracking-wide">
              Channels
            </h2>
            <Button variant="ghost" size="icon" className="h-6 w-6">
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          {loading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-8 bg-slate-100 rounded animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-1">
              {rooms.map((room) => (
                <Link
                  key={room._id}
                  href={`/app/rooms/${room._id}`}
                  className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors hover:bg-slate-100 ${
                    isActiveRoom(room._id)
                      ? "bg-slate-100 text-slate-900 font-medium"
                      : "text-slate-600"
                  }`}
                >
                  {getRoomIcon(room)}
                  <span className="flex-1 truncate">{getRoomName(room)}</span>
                  <span className="text-xs text-slate-400">{room.membersCount}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Profile Section */}
      <div className="p-4 border-t border-slate-200">
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user?.avatarUrl} alt={user?.name} />
                <AvatarFallback>
                  {user?.name?.charAt(0)?.toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900 truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {user?.email}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" className="h-6 w-6">
                  <Settings className="h-3 w-3" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6"
                  onClick={logout}
                >
                  <LogOut className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
