# BOT + API (Hospedar 24/7)

Este pacote é o **BOT do WhatsApp (Baileys)** + **API HTTP** (Express) que o site vai chamar.

## Onde hospedar
- Render (Web Service), Railway, Fly.io ou VPS. (Precisa rodar 24/7)

## Como iniciar
```bash
npm install
npm start
```

## Variáveis de ambiente (obrigatórias)
- `PORT` = porta do host (Render/Railway define automaticamente)
- `API_KEY` = chave para proteger `/api/send/*` (a mesma do site em `config.js`)
- `CORS_ORIGIN` = domínio(s) do seu site na Vercel. Ex:
  - `https://seu-site.vercel.app`
  - ou múltiplos: `https://seu-site.vercel.app,https://seu-dominio.com`
- `RAPIDAPI_KEY` = sua key da RapidAPI (TikTok/Spotify)
- `ADMIN_TOKEN` = token do painel `/admin` (premium)

## Rotas
- `GET /admin` (painel premium)
- `POST /api/send/tiktok`
- `POST /api/send/instagram`
- `POST /api/send/spotify`
- `POST /api/send/wiki`

Todas as rotas `/api/send/*` exigem header:
- `x-api-key: <API_KEY>`
