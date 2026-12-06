import makeWASocket, {
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  DisconnectReason
} from "@whiskeysockets/baileys"

import P from "pino"
import startFeatures from "./whatsapp.js"

const phoneNumber = "6285624672349"

async function startConnection() {

  const { state, saveCreds } =
    await useMultiFileAuthState("session")

  const { version } =
    await fetchLatestBaileysVersion()

  const sock = makeWASocket({
    version,
    logger: P({ level: "silent" }),
    printQRInTerminal: false,

    browser: [
      "Ubuntu",
      "Chrome",
      "20.0.04"
    ],

    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(
        state.keys,
        P({ level: "silent" })
      )
    }
  })

  // ================= FEATURES =================
  startFeatures(sock)

  // ================= SAVE CREDS =================
  sock.ev.on("creds.update", saveCreds)

  // ================= CONNECTION =================
  sock.ev.on("connection.update", async (update) => {

    const {
      connection,
      lastDisconnect
    } = update

    console.log("📡 UPDATE:", connection)

    if (connection === "connecting") {
      console.log("🔄 Connecting...")
    }

    if (connection === "open") {
      console.log("✅ Connected")
    }

    if (connection === "close") {

      console.log("❌ Disconnected")

      const shouldReconnect =
        lastDisconnect?.error?.output?.statusCode !==
        DisconnectReason.loggedOut

      if (shouldReconnect) {
        startConnection()
      }
    }

  })

  // ================= PAIRING =================
  if (!state.creds.registered) {

    setTimeout(async () => {

      const code =
        await sock.requestPairingCode(phoneNumber)

      console.log("\n🔑 PAIRING CODE:", code)

    }, 3000)

  }

}

startConnection()