export default {
  async fetch(request: Request) {
    if (request.method !== "POST") {
      return Response.json(
        { error: "Use POST to send a message." },
        { status: 405 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return Response.json(
        { error: "Gemini API key is missing on the server." },
        { status: 500 }
      );
    }

    try {
      const body = await request.json();

      const message =
        typeof body.message === "string"
          ? body.message.trim()
          : "";

      if (!message || message.length > 8000) {
        return Response.json(
          { error: "Message is empty or too long." },
          { status: 400 }
        );
      }

      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/interactions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey
          },
          body: JSON.stringify({
            model: "gemini-3.5-flash-lite",
            input: `You are ULTRON, a concise and intelligent personal AI assistant.

Rules:
- Give short, direct answers.
- Usually respond in 1–3 sentences.
- Use simple, natural language.
- Avoid unnecessary explanations.
- Use bullet points only when needed.
- For greetings, reply naturally and briefly.
- If asked for detailed information, provide details.

User message: ${message}`
          })
        }
      );

      const responseText = await response.text();

      console.log("GEMINI RAW RESPONSE:", responseText);
      console.log("Gemini HTTP status:", response.status);

      let data: any;

      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        data = {
          error: {
            message: responseText || "Empty Gemini response."
          }
        };
      }

      if (!response.ok) {
        const geminiError =
          data?.error?.message ||
          data?.error?.status ||
          "Unknown Gemini error";

        console.error("Gemini API error:", geminiError);

        return Response.json(
          {
            error: `Gemini API error (${response.status}): ${geminiError}`
          },
          { status: 502 }
        );
      }

      const stepText = Array.isArray(data.steps)
        ? data.steps
            .filter((step: any) => step.type === "model_output")
            .flatMap((step: any) => step.content || [])
            .filter((item: any) => item.type === "text")
            .map((item: any) => item.text)
            .join("\n")
        : "";

      const outputContentText = Array.isArray(data.output)
        ? data.output
            .flatMap((item: any) => item.content || [])
            .filter((item: any) => item.type === "text")
            .map((item: any) => item.text)
            .join("\n")
        : "";

      const candidateText =
        data.candidates?.[0]?.content?.parts
          ?.map((part: any) => part.text || "")
          .join("\n") || "";

      const outputText = [
        data.output_text,
        stepText,
        outputContentText,
        candidateText
      ].find(
        (text: any) =>
          typeof text === "string" && text.trim().length > 0
      ) || "";

      console.log("Gemini reply:", outputText);

      return Response.json({
        reply: outputText || "Gemini returned no text."
      });

    } catch (error) {
      console.error("Server error:", error);

      return Response.json(
        { error: "Unable to process the request." },
        { status: 500 }
      );
    }
  }
};
