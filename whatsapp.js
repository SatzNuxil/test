import { getContentType } from "@whiskeysockets/baileys"

export default function startFeatures(sock) {

  console.log("✅ Features Loaded")

  sock.ev.on("messages.upsert", async (m) => {

    console.log("📩 UPSERT:", JSON.stringify(m, null, 2))

    const msg = m.messages[0]

    if (!msg.message) return
    if (msg.key.fromMe) return

    let message = msg.message

    if (message.ephemeralMessage) {
      message = message.ephemeralMessage.message
    }

    const type = getContentType(message)

    console.log("📦 TYPE:", type)

    let text = ""

    if (type === "conversation") {
      text = message.conversation
    }

    if (type === "extendedTextMessage") {
      text = message.extendedTextMessage.text
    }

    console.log("📝 TEXT:", text)

    // ================= MENU =================
    if (
      text === "menu" ||
      text === ".menu" ||
      text === "!menu"
    ) {

      console.log("✅ MENU DETECTED")

      await sock.sendMessage(
        msg.key.remoteJid,
        {
          text: "🔥 BOT AKTIF"
        }
      )
    }

    // ================= IMAGE =================
    if (type === "imageMessage") {

      console.log("✅ IMAGE DETECTED")

      const img = message.imageMessage

      console.log({
        url: img.url,
        mimetype: img.mimetype,
        directPath: img.directPath
      })

    }

  })

}