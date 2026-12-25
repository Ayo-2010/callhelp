import "dotenv/config";
import express from "express";
import { createServer } from "node:http";
import { generateResponse } from "./services/ai.service.js";
import voiceRoutes from "./routes/voice.routes.js";
import { initializeConversationRelay } from "./websocket/conversation-relay.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Health check
app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    message: "CallHelp server is running!"
  });
});

// AI chat endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (typeof message !== "string" || !message.trim()) {
      res.status(400).json({
        error: "Please provide a valid message.",
      });
      return;
    }

    const aiResponse = await generateResponse(message);

    res.status(200).json({
      success: true,
      message: aiResponse,
    });

  } catch (error) {
    console.error("AI Error:", error);

    res.status(500).json({
      success: false,
      error: "Unable to process your request.",
    });
  }
});

// Voice route for Twilio
app.use(voiceRoutes);

// Export the app for Vercel serverless
export { app };

// Only start the server when running locally (not on Vercel)
if (process.env.VERCEL !== "1") {
  const server = createServer(app);

  // Initialize ConversationRelay WebSocket
  initializeConversationRelay(server);

  // Start server
  const PORT = Number(process.env.PORT || 3000);

  server.listen(PORT, () => {
    console.log(`CallHelp running on port ${PORT}`);
  });
}
