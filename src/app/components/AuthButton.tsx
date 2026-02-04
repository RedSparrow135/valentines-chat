"use client"

import { auth } from "@/lib/firebase"
import {
  GoogleAuthProvider,
  signInWithPopup,
  signInAnonymously,
  signOut
} from "firebase/auth"
import { useEffect, useState } from "react"

import "../styles/authButton.css"

export default function AuthButton(){

  const [user,setUser] = useState<any>(null)

  useEffect(()=>{
    return auth.onAuthStateChanged(u=>setUser(u))
  },[])

  const loginGoogle = async ()=>{
    const provider = new GoogleAuthProvider()
    await signInWithPopup(auth, provider)
  }

  const loginGuest = async ()=>{
    await signInAnonymously(auth)
  }

  const logout = async ()=>{
    await signOut(auth)
  }

  // ✅ LOGGED

  if(user){
    return(
      <div className="auth-wrapper">

        <div className="user-info">

         

          <span className="user-name">
            {user.isAnonymous ? "👻 Invitado" : user.displayName}
          </span>

        </div>

        <button 
          className="logout-btn"
          onClick={logout}
        >
          Salir
        </button>

      </div>
    )
  }

  // ❌ NOT LOGGED

  return(
    <div className="login-box">

      <button 
        className="login-btn google-btn"
        onClick={loginGoogle}
      >
        <img
          src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
          className="google-icon"
        />
        Entrar con Google
      </button>

      <button 
        className="login-btn guest-btn"
        onClick={loginGuest}
      >
        👻 Entrar como invitado
      </button>

    </div>
  )
}
