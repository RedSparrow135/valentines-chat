export type Message = {
  id: number
  text: string
  sender: "user" | "ai"
  time: string
  status: "sent" | "read"
}

export const initialMessages: Message[] = [
  {
    id: 1,
    text: "Hola amor 💖",
    sender: "ai",
    time: "7:20 p.m.",
    status: "read"
  },
  {
    id: 2,
    text: "Hola mi vida 🥰",
    sender: "user",
    time: "7:21 p.m.",
    status: "read"
  },
  {
    id: 3,
    text: "Te hice esta página solo para ti 💜",
    sender: "ai",
    time: "7:22 p.m.",
    status: "sent"
  }
]
