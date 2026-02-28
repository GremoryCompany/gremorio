const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");
const ms = require("ms");
const axios = require("axios");


// ================== JSON HELPERS ==================
function readJson(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) {
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, JSON.stringify(fallback, null, 2));
      return fallback;
    }
    const raw = fs.readFileSync(filePath, "utf-8");
    const parsed = JSON.parse(raw || "null");
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson(filePath, obj) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(obj, null, 2));
}

// ================== ADMIN AUTH ==================
function requireAdmin(req, res) {
  const token = (req.body && req.body.token) || "";
  const expected = process.env.ADMIN_TOKEN || "";
  if (!expected || token !== expected) {
    res.status(401).json({ erro: "Token inválido" });
    return true; // bloqueia
  }
  return false;
}

// ================== NORMALIZA NÚMERO ==================
function normalizeNumber(number) {
  if (!number) return null;
  let digits = String(number).replace(/\D/g, "");
  if (digits.length === 10 || digits.length === 11) digits = "55" + digits;
  if (!digits) return null;
  return digits + "@s.whatsapp.net";
}

// ================== SPOTIFY RAPID (IGUAL SEU CASE) ==================
async function baixarSpotifyRapid(linkSpotify) {
  const { data } = await axios.get(
    "https://spotify-downloader9.p.rapidapi.com/downloadSong",
    {
      params: { songId: linkSpotify },
      headers: {
        "x-rapidapi-key": process.env.RAPIDAPI_KEY || "",
        "x-rapidapi-host": "spotify-downloader9.p.rapidapi.com",
      },
      timeout: 20000,
    }
  );

  if (!data || !data.success || !data.data) {
    throw new Error("Não foi possível baixar (RapidAPI).");
  }

  return {
    musica: data.data.title,
    artista: data.data.artist,
    album: data.data.album,
    capa: data.data.cover,
    audioUrl: data.data.downloadLink,
    dataLancamento: data.data.releaseDate,
  };
}

// ================== WEB SERVER ==================
function startWeb({ sock, premiumPath, port = process.env.PORT ? Number(process.env.PORT) : 3000 } = {}) {
  const app = express();
  const pub = path.join(__dirname, "public");

  app.use(express.json());

  // CORS (para o site na Vercel chamar o BOT/API)
  // Ex: CORS_ORIGIN="https://seu-site.vercel.app,https://seu-dominio.com"
  const corsOrigins = (process.env.CORS_ORIGIN || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  // Se CORS_ORIGIN não estiver definido, bloqueia requisições cross-origin por padrão.
  app.use(
    cors({
      origin: corsOrigins.length ? corsOrigins : false,
      methods: ["GET", "POST"],
    })
  );

  // ADMIN UI
  app.get("/admin", (_req, res) => res.sendFile(path.join(pub, "admin.html")));

  // ================= API KEY (protege /api/send/*) =================
  function requireApiKey(req, res) {
    const key = req.headers["x-api-key"] || req.body?.apiKey || "";
    const expected = process.env.API_KEY || "";
    if (!expected || key !== expected) {
      res.status(401).json({ erro: "API key inválida" });
      return true;
    }
    return false;
  }

  // ================= PREMIUM =================
  app.post("/admin/api/premium/add", (req, res) => {
    if (requireAdmin(req, res)) return;

    const { id, duration } = req.body;
    if (!id) return res.status(400).json({ erro: "ID obrigatório" });

    const durationMs = ms(duration);
    if (!durationMs) return res.status(400).json({ erro: "Duração inválida" });

    let premium = readJson(premiumPath, []);
    if (!Array.isArray(premium)) premium = [];

    const expiration = Date.now() + durationMs;
    const existing = premium.find((x) => x.id === id);

    if (existing) existing.expired = expiration;
    else premium.push({ id, expired: expiration });

    writeJson(premiumPath, premium);
    return res.json({ ok: true });
  });

  app.post("/admin/api/premium/remove", (req, res) => {
    if (requireAdmin(req, res)) return;

    const id = req.body?.id;
    if (!id) return res.status(400).json({ erro: "ID obrigatório" });

    let premium = readJson(premiumPath, []);
    premium = Array.isArray(premium) ? premium.filter((x) => x.id !== id) : [];
    writeJson(premiumPath, premium);

    return res.json({ ok: true });
  });

  app.post("/admin/api/premium/list", (req, res) => {
    if (requireAdmin(req, res)) return;

    const premium = readJson(premiumPath, []);
    return res.json({ ok: true, items: Array.isArray(premium) ? premium : [] });
  });

  // ================= DOWNLOADS =================
// play tikotk ne pai

async function baixarTikTokRapid(url) {
    const res = await axios.post(
        "https://tiktok-video-no-watermark2.p.rapidapi.com/",
        new URLSearchParams({ url }),
        {
            headers: {
                "content-type": "application/x-www-form-urlencoded",
                "x-rapidapi-host": "tiktok-video-no-watermark2.p.rapidapi.com",
                "x-rapidapi-key": process.env.RAPIDAPI_KEY || ""
            }
        }
    );

    if (res.data.code !== 0) {
        throw new Error("API retornou erro");
    }

    return {
        video: res.data.data.play,      // SEM watermark
        videoWM: res.data.data.wmplay,  // COM watermark
        audio: res.data.data.music,
        titulo: res.data.data.title,
        thumb: res.data.data.cover,
        autor: res.data.data.author.nickname
    };
}

  // TIKTOK
  app.post("/api/send/tiktok", async (req, res) => {
    try {
      if (!sock) return res.status(500).json({ erro: "Sock não configurado" });
      if (requireApiKey(req, res)) return;

      const { number, url } = req.body;
      const jid = normalizeNumber(number);

      if (!jid || !url) {
        return res.status(400).json({ erro: "Número e URL obrigatórios" });
      }

      const data = await baixarTikTokRapid(url);

      if (!data || !data.video) {
        return res.status(500).json({ erro: "Erro ao obter vídeo" });
      }

      await sock.sendMessage(jid, {
        video: { url: data.video },
        caption:
          `🔥 *TikTok baixado*\n\n` +
          `🎵 ${data.titulo || "Sem título"}\n` +
          `👤 ${data.autor || "Desconhecido"}`,
      });

      return res.json({ ok: true });
    } catch (e) {
      console.log(e.response?.data || e.message);
      return res.status(500).json({ erro: "Erro TikTok" });
    }
  });

  // INSTAGRAM (corrigido: usa data.url e pode ser array)
  app.post("/api/send/instagram", async (req, res) => {
    try {
      if (!sock) return res.status(500).json({ erro: "Sock não configurado" });
      if (requireApiKey(req, res)) return;

      const { number, url } = req.body;
      const jid = normalizeNumber(number);

      if (!jid || !url) {
        return res.status(400).json({ erro: "Número e URL obrigatórios" });
      }

      const api = await axios.get(
        `https://ninx.fun/api/download/instagram?url=${encodeURIComponent(
          url
        )}&apikey=fuJe`,
        { timeout: 20000 }
      );

      // pode vir api.data.url = ["..."] ou string
      const media = Array.isArray(api.data?.url) ? api.data.url[0] : api.data?.url;

      if (!media) {
        return res.status(500).json({ erro: "Não encontrei mídia no Instagram" });
      }

      await sock.sendMessage(jid, {
        video: { url: media },
        caption: "📸 Instagram",
      });

      return res.json({ ok: true });
    } catch (e) {
      console.log(e.response?.data || e.message);
      return res.status(500).json({ erro: "Erro Instagram" });
    }
  });

  // SPOTIFY (corrigido: igual seu case -> pesquisa ninx + download Rapid)
  app.post("/api/send/spotify", async (req, res) => {
    try {
      if (!sock) return res.status(500).json({ erro: "Sock não configurado" });
      if (requireApiKey(req, res)) return;

      const { number, nome } = req.body;
      const jid = normalizeNumber(number);

      if (!jid || !nome) {
        return res.status(400).json({ erro: "Número e nome obrigatórios" });
      }

      // 1) pesquisa
      const search = await axios.get(
        `https://ninx.fun/api/pesquisa/spotify?nome=${encodeURIComponent(
          nome
        )}&apikey=fuJe`,
        { timeout: 20000 }
      );

      const resultados = search.data?.result || search.data;
      if (!Array.isArray(resultados) || resultados.length === 0) {
        return res.status(404).json({ erro: "Música não encontrada" });
      }

      const primeira = resultados[0];
      const linkSpotify = primeira.url;
      if (!linkSpotify) {
        return res.status(500).json({ erro: "Resultado sem URL do Spotify" });
      }

      // 2) baixa na rapid
      const dl = await baixarSpotifyRapid(linkSpotify);

      // 3) envia capa
      if (dl.capa) {
        await sock.sendMessage(jid, {
          image: { url: dl.capa },
          caption: `🎵 *${dl.musica}*\n👤 *Artista:* ${dl.artista}\n💿 *Álbum:* ${dl.album}\n📅 *Lançamento:* ${dl.dataLancamento}`,
        });
      }

      // 4) envia audio
      await sock.sendMessage(jid, {
        audio: { url: dl.audioUrl },
        mimetype: "audio/mpeg",
        fileName: `${dl.musica}.mp3`,
      });

      return res.json({ ok: true });
    } catch (e) {
      console.log(e.response?.data || e.message);
      return res.status(500).json({ erro: "Erro Spotify" });
    }
  });

  // WIKIPEDIA (corrigido: usa api certa e lê api.data)
  app.post("/api/send/wiki", async (req, res) => {
    try {
      if (!sock) return res.status(500).json({ erro: "Sock não configurado" });
      if (requireApiKey(req, res)) return;

      const { number, query } = req.body;
      const jid = normalizeNumber(number);

      if (!jid || !query) {
        return res.status(400).json({ erro: "Número e query obrigatórios" });
      }

      // seu case usa /api/pesquisa/wiki?nome=...
      const resp = await axios.get(
        `https://ninx.fun/api/pesquisa/wiki?nome=${encodeURIComponent(
          query
        )}&apikey=gremory`,
        { timeout: 20000 }
      );

      const wiki = resp.data;

      if (!wiki || !wiki.status) {
        return res.status(404).json({ erro: "Não encontrado na Wikipédia" });
      }

      let titulo = wiki.titulo || "Sem título";
      let resumo = wiki.resumo || "Sem resumo disponível.";
      let fonte = wiki.fonte || "Wikipedia";
      let link = wiki.link || "Não disponível";

      if (resumo.length > 1500) resumo = resumo.slice(0, 1500) + "...";

      const mensagem = `📚 *${titulo}*\n\n${resumo}\n\n🔎 *Fonte:* ${fonte}\n🌐 *Link:* ${link}`;

      if (wiki.imagem) {
        // tenta enviar com imagem (se falhar manda só texto)
        try {
          await sock.sendMessage(jid, {
            image: { url: wiki.imagem },
            caption: mensagem,
          });
        } catch (imgErr) {
          console.log("Erro ao enviar imagem wiki:", imgErr.message);
          await sock.sendMessage(jid, { text: mensagem });
        }
      } else {
        await sock.sendMessage(jid, { text: mensagem });
      }

      return res.json({ ok: true });
    } catch (e) {
      console.log(e.response?.data || e.message);
      return res.status(500).json({ erro: "Erro Wiki" });
    }
  });

  app.listen(port, () => {
    console.log(`[WEB] API rodando em http://localhost:${port}`);
  });
}

module.exports = { startWeb };