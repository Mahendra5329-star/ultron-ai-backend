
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
        typeof body.message === "string" ? body.message.trim() : "";

      if (!message || message.length > 8000) {
        return Response.json(
          { error: "Message must contain 1–8000 characters." },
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
            model: "gemini-helium",
            input: message
          })
        }
      );

      const data = await response.json();
      const responseText = await response.text();

console.log("Gemini HTTP status:", response.status);
console.log("Gemini raw response:", responseText);

let data: any;

try {
  data = responseText ? JSON.parse(responseText) : {};
} catch {
  data = {
    error: {
      message: responseText || "Gemini returned an empty response."
    }
  };
}

      if (!response.ok) {
  const geminiError =
    data?.error?.message ||
    data?.error?.status ||
    "Unknown Gemini error";

  console.error(
    "Gemini API error:",
    response.status,
    geminiError
  );

  return Response.json(
    {
      error: `Gemini API error (${response.status}): ${geminiError}`
    },
    { status: 502 }
  );
      }
try {
      const body = await request.json();
      const message =
        typeof body.message === "string" ? body.message.trim() : "";

      if (!message || message.length > 8000) {
        return Response.json(
          { error: "Message must contain 1–8000 characters." },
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
            model: "gemini-helium",
            input: message
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return Response.json(
          { error: "Gemini request failed. Check server configuration." },
          { status: response.status }
        );
      }

      return Response.json({
        reply: data.output_text || "No response received."
      });

    } catch {
      return Response.json(
        { error: "Unable to process the request." },
        { status: 500 }
      );
    }
  }
};
      
      
