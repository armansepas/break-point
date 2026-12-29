export async function POST(request: Request) {
  const origin = process.env.API_ORIGIN ?? 'http://127.0.0.1:4000'
  const response = await fetch(origin + '/orders', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: await request.text(), signal: AbortSignal.timeout(5000)
  })
  return Response.json(await response.json(), { status: response.status })
}
