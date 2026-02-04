"use client"

import { useEffect, useState } from "react"
import { auth, db } from "@/lib/firebase"
import {
  collection,
  onSnapshot,
  addDoc,
  serverTimestamp,
  doc,
  getDocs,
  deleteDoc,
  updateDoc
} from "firebase/firestore"
import { useRouter } from "next/navigation"
import AuthButton from "./components/AuthButton"

import "./home.css"

interface Room {
  id: string
  name: string
  users: number
  maxUsers: number
  ownerId: string
  password?: string | null
}

export default function Home(){

  const [rooms,setRooms] = useState<Room[]>([])
  const [user,setUser] = useState<any>(null)

  const router = useRouter()

  // 👤 usuario realtime
  useEffect(()=>{
    const unsub = auth.onAuthStateChanged(u=>{
      setUser(u)
    })
    return ()=>unsub()
  },[])

  // 📡 rooms
  useEffect(()=>{

    const unsub = onSnapshot(collection(db,"rooms"), async snap=>{

      const list:Room[] = []

      for(const d of snap.docs){

        const usersSnap = await getDocs(
          collection(db,"rooms",d.id,"users")
        )

        const data = d.data()

        list.push({
          id:d.id,
          name:data.name,
          maxUsers:data.maxUsers,
          ownerId:data.ownerId,
          password:data.password || null,
          users: usersSnap.size
        })
      }

      setRooms(list)
    })

    return ()=>unsub()

  },[])

  // ➕ crear sala
  const createRoom = async ()=>{

    if(!user){
      alert("Debes iniciar sesión")
      return
    }

    const name = prompt("Nombre de sala:")
    if(!name) return

    const maxUsers = Number(prompt("Capacidad:", "5"))
    if(!maxUsers) return

    const password = prompt("Contraseña (opcional):")

    const ref = await addDoc(collection(db,"rooms"),{
      name,
      ownerId:user.uid,
      maxUsers,
      password: password || null,
      createdAt: serverTimestamp()
    })

    router.push(`/chat/${ref.id}`)
  }

  const enterRoom = (room:Room)=>{
    router.push(`/chat/${room.id}`)
  }

  const editRoom = async (room:Room)=>{

    const name = prompt("Nuevo nombre:",room.name)
    if(!name) return

    const max = Number(prompt("Capacidad:",String(room.maxUsers)))
    if(!max) return

    const pass = prompt("Contraseña:",room.password || "")

    await updateDoc(doc(db,"rooms",room.id),{
      name,
      maxUsers:max,
      password: pass || null
    })
  }

  const deleteRoom = async (id:string)=>{
    if(confirm("Eliminar sala?")){
      await deleteDoc(doc(db,"rooms",id))
    }
  }

  return(
    <div className="home-container">

      {/* HEADER */}
      <div className="home-header">

        <h1>💜 Private Rooms</h1>

        <div className="user-box">

          {user?.photoURL && (
            <img
              src={user.photoURL}
              className="user-avatar"
            />
          )}

          <AuthButton/>

        </div>

      </div>

      {/* ROOMS */}

      <div className="rooms-grid">

        {rooms.map(r=>{

          const isAdmin = r.ownerId === user?.uid

          return(
            <div key={r.id} className="room-card">

              <div className="room-name">
                💬 {r.name}
              </div>

              <div className="room-users">
                {r.users}/{r.maxUsers} usuarios
              </div>

              <div className="room-actions">

                <button 
                  className="btn btn-enter"
                  onClick={()=>enterRoom(r)}
                >
                  Entrar
                </button>

                {isAdmin && (
                  <>
                    <button 
                      className="btn btn-edit"
                      onClick={()=>editRoom(r)}
                    >
                      Editar
                    </button>

                    <button 
                      className="btn btn-delete"
                      onClick={()=>deleteRoom(r.id)}
                    >
                      Eliminar
                    </button>
                  </>
                )}

              </div>

            </div>
          )
        })}

      </div>

      <button className="create-btn" onClick={createRoom}>
        ➕ Crear sala
      </button>

    </div>
  )
}
