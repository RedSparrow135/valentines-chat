"use client"

import { use } from "react"
import Chat from "@/app/components/Chat"
import "../../styles/chat.css"

export default function ChatPage({ params }:{ params: Promise<{ roomId: string }> }) {

  const { roomId } = use(params)   // 👈 importante

  return <Chat roomId={roomId} />
}
