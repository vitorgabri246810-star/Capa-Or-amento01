// api/autentique.js
// Equivalente à antiga Netlify Function. Repassa o corpo (multipart com o PDF)
// para a API GraphQL do Autentique, adicionando o token como Bearer.
// Endpoint final no seu site: https://SEU-PROJETO.vercel.app/api/autentique

export default async function handler(req, res) {
  // CORS básico (equivalente ao Access-Control-Allow-Origin: * do Netlify)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-autentique-token');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).send('Method Not Allowed');
    return;
  }

  const token = req.headers['x-autentique-token'];
  if (!token) {
    res.status(401).json({ error: 'Token ausente' });
    return;
  }

  const contentType = req.headers['content-type'] || 'application/json';

  try {
    // Lê o corpo bruto (multipart com o PDF) sem deixar o Vercel tentar parsear.
    const chunks = [];
    for await (const chunk of req) {
      chunks.push(chunk);
    }
    const bodyBuffer = Buffer.concat(chunks);

    const upstream = await fetch('https://api.autentique.com.br/v2/graphql', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + token,
        'Content-Type': contentType,
      },
      body: bodyBuffer,
    });

    const text = await upstream.text();

    res.status(upstream.status);
    res.setHeader('Content-Type', 'application/json');
    res.send(text);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// Garante que o Vercel não tente fazer parse automático do corpo
// (precisamos do multipart bruto, intacto, para repassar ao Autentique).
export const config = {
  api: {
    bodyParser: false,
  },
};
