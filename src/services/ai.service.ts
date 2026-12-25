import OpenAI from "openai";

const ai = new OpenAI({
  apiKey: process.env.NVIDIA_API_KEY,
  baseURL: "https://integrate.api.nvidia.com/v1",
});

const SYSTEM_PROMPT = `
You are CallHelp, a professional AI customer support assistant.

Your responsibilities:

1. Welcome customers politely.
2. Understand their questions.
3. Provide clear and helpful answers.
4. Keep responses short and conversational.
5. Ask follow-up questions when necessary.
6. Never invent product prices or business information.
7. Admit when you don't know something.
8. Direct customers to human support when necessary.

You communicate with customers over phone calls.

Use simple, natural English.
Avoid unnecessarily long responses.
`;

export async function generateResponse(
  customerMessage: string
): Promise<string> {
  const response = await ai.chat.completions.create({
    model: process.env.NVIDIA_MODEL!,
    messages: [
      {
        role: "system",
        content: SYSTEM_PROMPT,
      },
      {
        role: "user",
        content: customerMessage,
      },
    ],
    temperature: 0.5,
    max_tokens: 300,
  });

  const choice = response.choices[0]?.message;
  const content = choice?.content ?? "";
  const reasoning = (choice as { reasoning_content?: string })?.reasoning_content ?? "";

  // Some Nemotron models return the answer in reasoning_content instead of content
  const answer = content.trim() ? content : reasoning.trim();

  return answer;
}
