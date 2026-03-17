export async function GET() {
  console.log('Testing direct fetch...');
  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: 'Hi' }]
      }),
      signal: AbortSignal.timeout(5000)
    });
    const data = await res.json();
    return new Response(JSON.stringify(data));
  } catch (e: any) {
    return new Response('Error: ' + e.message, { status: 500 });
  }
}
