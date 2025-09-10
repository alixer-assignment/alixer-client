"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { getRoomById } from "@/app/_server_action/rooms";
import { Room } from "@/lib/types/room";
import { useAuthStore } from "@/store/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Hash, 
  Lock, 
  MessageSquare, 
  Users, 
  Calendar,
  Send,
  MoreVertical,
  Phone,
  Video,
  Info
} from "lucide-react";

export default function RoomPage() {
  const params = useParams();
  const roomId = params.id as string;
  const { accessToken } = useAuthStore();
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      id: "1",
      content: "Welcome to the room! 👋",
      author: "System",
      timestamp: new Date().toISOString(),
      isSystem: true
    }
  ]);

  useEffect(() => {
    if (roomId && accessToken) {
      fetchRoom();
    }
  }, [roomId, accessToken]);

  const fetchRoom = async () => {
    try {
      setLoading(true);
      const roomData = await getRoomById(roomId, accessToken || "");
      setRoom(roomData);
    } catch (error) {
      console.error("Failed to fetch room:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    const newMessage = {
      id: Date.now().toString(),
      content: message,
      author: "You",
      timestamp: new Date().toISOString(),
      isSystem: false
    };

    setMessages(prev => [...prev, newMessage]);
    setMessage("");
  };

  const getRoomIcon = (room: Room) => {
    if (room.type === "direct") {
      return <MessageSquare className="h-5 w-5 text-blue-500" />;
    }
    return room.isPrivate ? (
      <Lock className="h-5 w-5 text-orange-500" />
    ) : (
      <Hash className="h-5 w-5 text-green-500" />
    );
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading room...</p>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="h-8 w-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Room not found</h3>
          <p className="text-slate-600">The room you're looking for doesn't exist or you don't have access to it.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Room Header */}
      <div className="border-b border-slate-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {getRoomIcon(room)}
            <div>
              <h1 className="text-lg font-semibold text-slate-900">{room.name}</h1>
              <p className="text-sm text-slate-600">
                {room.type === "direct" ? "Direct Message" : "Channel"} • {room.membersCount} members
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon">
              <Phone className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon">
              <Video className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon">
              <Info className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-3 ${msg.isSystem ? 'justify-center' : ''}`}>
            {!msg.isSystem && (
              <Avatar className="h-8 w-8">
                <AvatarImage src="" alt={msg.author} />
                <AvatarFallback>
                  {msg.author.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            )}
            <div className={`flex-1 ${msg.isSystem ? 'text-center' : ''}`}>
              {!msg.isSystem && (
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium text-slate-900">{msg.author}</span>
                  <span className="text-xs text-slate-500">{formatTime(msg.timestamp)}</span>
                </div>
              )}
              <div className={`text-sm ${msg.isSystem ? 'text-slate-500 italic' : 'text-slate-900'}`}>
                {msg.content}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Message Input */}
      <div className="border-t border-slate-200 p-4">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={`Message ${room.name}...`}
            className="flex-1"
          />
          <Button type="submit" disabled={!message.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
