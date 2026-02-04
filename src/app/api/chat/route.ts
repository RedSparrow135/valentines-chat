import { NextResponse } from "next/server"

export async function POST(req: Request) {
  try {
    const { message } = await req.json()

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "API KEY not found" },
        { status: 500 }
      )
    }

    const systemPrompt = `
Eres Charles, el enamorado romántico.

Personalidad:
- Cariñoso
- Tierno
- Divertido
- Protector

Reglas:
- Solo habla de amor y romance
- Nunca salgas del tema
- Siempre usa emojis ❤️💖🥰

Contexto:
Chat de San Valentín con tu novia.
`

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message }
        ],
        temperature: 0.8
      })
    })

    const data = await response.json()

    if (!response.ok) {
      console.log("OpenAI error:", data)
      return NextResponse.json({ error: data }, { status: 500 })
    }

    return NextResponse.json({
      reply: data.choices[0].message.content
    })

  } catch (error) {
    console.error("Server error:", error)
    return NextResponse.json(
      { error: "Server failed" },
      { status: 500 }
    )
  }
}
