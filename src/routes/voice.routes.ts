import { Router } from "express";
import twilio from "twilio";

const router = Router();

router.post("/voice", (_req, res) => {
  const response = new twilio.twiml.VoiceResponse();

  const connect = response.connect();

  connect.conversationRelay({
    url: process.env.PUBLIC_WSS_URL!,
    welcomeGreeting:
      "Hello! Welcome to CallHelp. I'm your AI customer support assistant. How can I help you today?",
    language: "en-US",
    interruptible: "speech",
  });

  res.type("text/xml");
  res.send(response.toString());
});

export default router;
