import { signInAnonymously } from "firebase/auth"
import { auth } from "./firebase"

export const signInGuest = async () => {
  await signInAnonymously(auth)
}
