"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import RoomList from "@/components/RoomList";

export default function RoomsPage() {
  const [selectedRoomId, setSelectedRoomId] = useState<string | undefined>();
  const router = useRouter();

  const handleRoomSelect = (roomId: string) => {
    setSelectedRoomId(roomId);
    router.push(`/app/rooms/${roomId}`);
  };

  return (
    <div className="h-screen flex">
      {/* Room List Sidebar */}
      <div className="w-80 border-r border-slate-200 bg-white">
        <RoomList 
          onRoomSelect={handleRoomSelect}
          selectedRoomId={selectedRoomId}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-slate-400 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-slate-900 mb-2">Select a room</h3>
          <p className="text-slate-500">Choose a room from the sidebar to start chatting</p>
        </div>
      </div>
    </div>
  );
}