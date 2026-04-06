export async function POST(req) {
  try {
    const { imageBase64 } = await req.json();
    if (!imageBase64) return Response.json({ error: "No image provided" }, { status: 400 });

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-opus-4-6",
        max_tokens: 1000,
        messages: [{
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: "image/jpeg", data: imageBase64 } },
            {
              type: "text",
              text: `You are reading a Silverware POS server end-of-shift report. Extract the following values and return ONLY a valid JSON object with no extra text, markdown, or explanation. Use null for any value not found.

Fields:
- food_sales: food sales subtotal (number)
- liquor_sales: liquor / spirits sales subtotal (number)
- wine_sales: total wine sales subtotal including both glass and bottle (number)
- beer_sales: beer sales subtotal (number)
- total_sales: total net sales (number)
- non_cash_tips: total non-cash / credit card tips (number)
- house_account_18: any 18% house account gratuity (number)
- gratuities: any other auto-gratuities (number)
- service_charges: any service charges (number)

Return exactly this shape:
{"food_sales":0,"liquor_sales":0,"wine_sales":0,"beer_sales":0,"total_sales":0,"non_cash_tips":0,"house_account_18":0,"gratuities":0,"service_charges":0}`
            },
          ],
        }],
      }),
    });

    const data = await response.json();
    if (!response.ok) return Response.json({ error: "API error", detail: data }, { status: 500 });
    const text = data.content?.find((b) => b.type === "text")?.text || "";
    const clean = text.replace(/```json|```/g, "").trim();
    return Response.json(JSON.parse(clean));
  } catch (err) {
    console.error("Extract error:", err);
    return Response.json({ error: "Failed to extract data" }, { status: 500 });
  }
}
