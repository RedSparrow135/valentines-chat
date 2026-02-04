"use client"

import { useEffect, useRef, useState } from "react"
import {
  collection,
  addDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  doc,
  deleteDoc
} from "firebase/firestore"
import { db, auth } from "@/lib/firebase"
import { Message } from "../types/message"
import { useRouter } from "next/navigation"

import MessageBubble from "./MessageBubble"
import ChatInput from "./ChatInput"
import { signInGuest } from "@/lib/guest"

interface ChatProps {
  roomId: string
}

interface RoomData {
  name: string
  maxUsers: number
  ownerId: string
}

export default function Chat({ roomId }: ChatProps){

  const [messages,setMessages] = useState<Message[]>([])
  const [users,setUsers] = useState<any[]>([])
  const [room,setRoom] = useState<RoomData | null>(null)
  const [isAdmin,setIsAdmin] = useState(false)

  const joinedRef = useRef(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  const router = useRouter()
  const [user,setUser] = useState<any>(null)

  // 👤 asegurar usuario (google o invitado)
  useEffect(()=>{

    const unsub = auth.onAuthStateChanged(async u=>{

      if(!u){
        await signInGuest()
      }else{
        setUser(u)
      }

    })

    return ()=>unsub()

  },[])

  // 📥 datos de sala
  useEffect(()=>{

    if(!roomId || !user) return

    const roomRef = doc(db,"rooms",roomId)

    const unsubRoom = onSnapshot(roomRef,snap=>{

      const data = snap.data() as RoomData

      if(!data){
        router.push("/")
        return
      }

      setRoom(data)

      setIsAdmin(data.ownerId === user.uid)

    })

    return ()=>unsubRoom()

  },[roomId,user])

  // 📢 mensaje sistema
  const sendSystemMessage = async (text:string)=>{

    await addDoc(collection(db,"rooms",roomId,"messages"),{
      text,
      senderId:"system",
      createdAt: serverTimestamp()
    })

  }

  // 🔥 entrar sala + listeners
  useEffect(()=>{

    if(!user) return

    const userRef = doc(db,"rooms",roomId,"users",user.uid)

    setDoc(userRef,{
      name: user.isAnonymous
        ? `Invitado-${user.uid.slice(0,5)}`
        : user.displayName
    })

    if(!joinedRef.current){

      const username = user.isAnonymous 
        ? "Un invitado"
        : user.displayName

      sendSystemMessage(`${username} entró al chat 💜`)

      joinedRef.current = true
    }

    // 💬 mensajes
    const msgQuery = query(
      collection(db,"rooms",roomId,"messages"),
      orderBy("createdAt")
    )

    const unsubMessages = onSnapshot(msgQuery,snap=>{
      setMessages(
        snap.docs.map(d=>({
          id:d.id,
          ...(d.data() as Message)
        }))
      )
    })

    // 👥 usuarios
    const unsubUsers = onSnapshot(
      collection(db,"rooms",roomId,"users"),
      snap=>{
        setUsers(snap.docs.map(d=>d.data()))
      }
    )

    return ()=>{
      unsubMessages()
      unsubUsers()
    }

  },[roomId,user])

  // 📜 scroll automático
  useEffect(()=>{
    bottomRef.current?.scrollIntoView({behavior:"smooth"})
  },[messages])

  // ✉ enviar mensaje
  const sendMessage = async (text:string)=>{

    if(!text.trim() || !user) return

    if(users.length < 2){
      alert("Esperando otra persona...")
      return
    }

    await addDoc(collection(db,"rooms",roomId,"messages"),{
      text,
      senderId:user.uid,
      createdAt: serverTimestamp()
    })

  }

  // 🚪 salir
  const leaveChat = async ()=>{

    if(!user) return

    await deleteDoc(
      doc(db,"rooms",roomId,"users",user.uid)
    )

    const username = user.isAnonymous
      ? "Un invitado"
      : user.displayName

    await sendSystemMessage(
      `👤 ${username} salió de la sala`
    )

    router.push("/")
  }

  // 🧨 borrar sala (admin)
  const deleteRoom = async ()=>{

    if(!confirm("¿Eliminar esta sala?")) return

    await deleteDoc(doc(db,"rooms",roomId))

    router.push("/")
  }

  return(
    <div className="chat-wrapper">

      {/* HEADER */}
      <div className="chat-header">

        💬 {room?.name || "Sala"}

        <span style={{marginLeft:10}}>
          ({users.length}/{room?.maxUsers})
        </span>

        <button className="leave-btn" onClick={leaveChat}>
          Salir
        </button>

        {isAdmin && (
          <button 
            style={{color:"red",marginLeft:10}}
            onClick={deleteRoom}
          >
            🧨 Eliminar sala
          </button>
        )}

      </div>

      {/* MENSAJES */}
      <div className="chat-messages">

        {messages.map(m=>{

          if(m.senderId === "system"){
            return(
              <div
                key={m.id}
                style={{
                  textAlign:"center",
                  margin:"10px 0",
                  color:"#aaa",
                  fontSize:14
                }}
              >
                {m.text}
              </div>
            )
          }

          return(
            <MessageBubble
              key={m.id}
              message={m}
              isMine={m.senderId === user?.uid}
            />
          )
        })}

        <div ref={bottomRef}/>

      </div>

      {/* INPUT */}

      {users.length >= 2 ? (
        <ChatInput onSend={sendMessage}/>
      ) : (
        <div className="waiting-box">
          ⏳ Esperando mínimo 2 personas...
        </div>
      )}

    </div>
  )
}
