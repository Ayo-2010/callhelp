import WebSocket, { WebSocketServer } from "ws";
import { Server } from "http";
import { generateResponse } from "../services/ai.service.js";

interface RelayMessage {
  type: string;
  voicePrompt?: string;
  last?: boolean;
  callSid?: string;
}

export function initializeConversationRelay(server: Server) {
  const wss = new WebSocketServer({
    server,
    path: "/ws",
  });

  wss.on("connection", (socket) => {
    console.log("Twilio ConversationRelay connected!");

    socket.on("message", async (rawMessage) => {
      try {
        const message = JSON.parse(
          rawMessage.toString()
        ) as RelayMessage;

        switch (message.type) {
          case "setup":
            console.log("Call session started");
            break;

          case "prompt":
            if (!message.last || !message.voicePrompt) {
              return;
            }

            console.log("Customer:", message.voicePrompt);

            const aiResponse = await generateResponse(
              message.voicePrompt
            );

            console.log("CallHelp:", aiResponse);

            if (socket.readyState === WebSocket.OPEN) {
              socket.send(
                JSON.stringify({
                  type: "text",
                  token: aiResponse,
                  last: true,
                  interruptible: true,
                })
              );
            }

            break;

          case "interrupt":
            console.log("Customer interrupted the AI");
            break;

          default:
            console.log("Received message:", message.type);
        }
      } catch (error) {
        console.error("Conversation error:", error);
      }
    });

    socket.on("close", () => {
      console.log("ConversationRelay disconnected");
    });

    socket.on("error", (error) => {
      console.error("WebSocket error:", error);
    });
  });

  return wss;
}
