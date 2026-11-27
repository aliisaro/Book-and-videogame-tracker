// Vercel serverless function: keeps the GameBrain API key out of the frontend
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const query = searchParams.get("query") ?? "";
  const path = id
    ? `/games/${encodeURIComponent(id)}`
    : `/games?query=${encodeURIComponent(query)}&limit=10`;

  const response = await fetch(`https://api.gamebrain.co/v1${path}`, {
    headers: { "x-api-key": process.env.GAME_BRAIN_API_KEY ?? "" },
  });
  return new Response(response.body, {
    status: response.status,
    headers: { "content-type": "application/json" },
  });
}
