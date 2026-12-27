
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
          { 
            
const outputText =
  data.output_text ||
  data.steps
    ?.filter((step: any) => step.type === "model_output")
    ?.flatMap((step: any) => step.content || [])
    ?.filter((item: any) => item.type === "text")
    ?.map((item: any) => item.text)
    ?.join("\n") ||
  "";

console.log("Gemini reply:", outputText);

return Response.json({
  reply: outputText || "Gemini returned no text."
});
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
            input: message
          })
        }
      );

      const responseText = await response.text();
      console.log("GEMINI RAW RESPONSE:", responseText);
      console.log("Gemini HTTP status:", response.status);

      let data: any;

      try {
        data = responseText
          ? JSON.parse(responseText)
          : {};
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

      return Response.json({
        reply:
  data.output_text ||
  data.output?.[0]?.content?.[0]?.text ||
  data.candidates?.[0]?.content?.parts?.[0]?.text ||
  "Gemini returned an empty response."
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
