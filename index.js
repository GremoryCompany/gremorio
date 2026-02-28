
//Modulos
const { default: makeWASocket,
  DisconnectReason, JulsBotIncConnect, getAggregateVotesInPollMessage, delay, makeCacheableSignalKeyStore, useMultiFileAuthState,
 fetchLatestBaileysVersion, 
 generateForwardMessageContent,
 prepareWAMessageMedia, 
 generateWAMessageFromContent, 
 generateMessageID,
  downloadContentFromMessage, 
  jidDecode,
   proto } = require("@whiskeysockets/baileys");
const fs = require('fs')
const path = require('path')

// Ponte para o painel/site avisar Premium via JSON
let sockGlobal = null;
let oldPremium = [];
const pendingPremiumNotices = new Map(); // id -> expired

function formatPtBr(ts){
  try { return new Date(ts).toLocaleString('pt-BR'); } catch { return String(ts); }
}

function fallbackJidFromId(id){
  const s = String(id || '');
  const digits = s.split('@')[0].replace(/\D/g,'');
  if (!digits) return null;
  return `${digits}@s.whatsapp.net`;
}

async function sendPremiumNotice(id, expired){
  if (!sockGlobal) {
    pendingPremiumNotices.set(String(id), expired);
    return;
  }

  const target = String(id || '').trim();
  if (!target) return;

  const msg = {
    text: `✨ *PREMIUM ATIVADO!*\n\nVocê foi adicionado ao *PREMIUM* 👑\n⏳ Validade: *${formatPtBr(expired)}*\n\n— Gremory Company`
  };

  // tenta enviar no id salvo (lid/jid)
  try {
    // validação leve
    const dec = (typeof jidDecode === 'function') ? jidDecode(target) : null;
    if (dec) {
      await sockGlobal.sendMessage(target, msg);
      return;
    }
  } catch (e) {
    // segue pro fallback
  }

  // fallback: tenta mandar em @s.whatsapp.net com os dígitos
  try {
    const fb = fallbackJidFromId(target);
    if (fb && (typeof jidDecode !== 'function' || jidDecode(fb))) {
      await sockGlobal.sendMessage(fb, msg);
    }
  } catch (e) {
    console.log('Erro ao enviar msg:', e?.message || e);
  }
}

// helper: lê JSON com fallback (evita crash por arquivo vazio/corrompido)
function readJson(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(fallback, null, 2))
      return fallback
    }
    const raw = fs.readFileSync(filePath, 'utf-8')
    const parsed = JSON.parse(raw || 'null')
    return (parsed === null || parsed === undefined) ? fallback : parsed
  } catch (e) {
    try { fs.writeFileSync(filePath, JSON.stringify(fallback, null, 2)) } catch {}
    return fallback
  }
}

const pathMod = require('path')
const { Boom } = require('@hapi/boom')
const NodeCache = require("node-cache")
const readline = require("readline")
const PhoneNumber = require('awesome-phonenumber')
const cfonts = require('cfonts');
const fetch = require('node-fetch')
const pino = require('pino')
const ms = require('parse-ms')
const toMs = require('ms')
const util = require("util")
const webp_mp4 = require("./db/js/webp_mp4.js")
const { convertSticker } = require('./db/js/swm.js')
const yts = require('yt-search')
const { validmove, setGame } = require('./db/tictactoe');
let _leveling = readJson('./db/json/leveling.json', [])
if (!Array.isArray(_leveling)) {
  _leveling = []
  try { fs.writeFileSync('./db/json/leveling.json', JSON.stringify(_leveling, null, 2)) } catch {}
}
const antilink = JSON.parse(fs.readFileSync('./db/json/antilink.json'));
const premium = require('./fuction/premium.js');
let _premium = readJson(path.join(__dirname, 'db/json/premium.json'), []);
const premiumPath = path.join(__dirname, 'db/json/premium.json');

// snapshot inicial
oldPremium = Array.isArray(_premium) ? [..._premium] : [];

// recarrega premium automaticamente quando o site/painel editar o arquivo
fs.watchFile(premiumPath, { interval: 1500 }, async () => {
  const newPremium = readJson(premiumPath, []);
  const list = Array.isArray(newPremium) ? newPremium : [];

  // detecta novos premiums (por id)
  const added = list.filter(novo => novo?.id && !oldPremium.some(old => old?.id === novo.id));

  // atualiza memória
  _premium = list;
  oldPremium = [...list];

  // envia aviso pros novos (se o bot estiver online; senão fica na fila)
  for (const u of added) {
    await sendPremiumNotice(u.id, u.expired);
  }
});


const antilinkgp = JSON.parse(fs.readFileSync('./db/json/antilinkgp.json'));
const akinatorSessions = {}
const { startAkinator, answerAkinator, getGuess } = require("./db/js/akinator")
const ytdl = require("ytdl-core");
const speed = require("performance-now");
const mimetype = require('mime-types')
const { exec, spawn, execSync } = require("child_process")

let phoneNumber = "5199999999"; // cambiar número
const axios = require("axios")
 const ffmpeg = require('fluent-ffmpeg')

 //color
const chalk = require('chalk')
const color = (text, color) => { return !color ? chalk.green(text) : chalk.keyword(color)(text) };
 var {
   botoes,
   visualizarmsg,
   modoaluguel,
   stopcmdlist,
   messagesched,
   blacksite,
   channel,
   idchatofc,
   idprivategp,
   dbgp,
   dono1, dono2, dono3, dono4, dono5, dono6
 } = require("./db/json/config-all.json");
 //baner
const banner = cfonts.render("Gremory", {
  font: 'pallet',
  align: 'center',
  gradient: ["green","blue"]
})
      // FUNCIONES DESCARGA 
const { fetchJson , getBuffer ,fetchBuffer } = require('./fuction/download/gets.js')
 const sleep = async (ms) => {return new Promise(resolve => setTimeout(resolve, ms))}
const epicPath = './settings/Grupo/Json/epic.json'

let epic = fs.existsSync(epicPath)
? JSON.parse(fs.readFileSync(epicPath))
: {}

let epicTimer = null

const {getExtension, getRandom } =require('./fuction/settings/fuctions.js')

 //Stickers
const { sendVideoAsSticker, sendImageAsSticker } = require('./fuction/sticker/rename.js');
const { sendVideoAsSticker2, sendImageAsSticker2 } = require('./fuction/sticker/rename2.js');
 
 //Grupos js
const { MoneyOfSender, addkoin, delkoin, AddReg, checkOfReg , addLevel, addXp,levelOfsender , xpOfsender ,checkOfRegM ,addkoinM , delkoinM , MoneyOfM,Rxp, addRxp ,addRep , delRep , repUser  } = require('./settings/Grupo/Js/reg.js')
     
           // GAMES
const  { addClaim , checkClaim , timeClaim ,expiredClaim } = require('./Games/Js/claim.js')
const { checkCasino,checkAttp,checkEmoji,checkEve, addClaimTraga, checkClaimTraga, timeClaimTraga, checkRuleta,checkMinar,addCasino,addAttp,addEmoji,addEve,addRuleta ,addMinar,expiredCasino,expiredMinar,expiredAttp,expiredEmoji,expiredEve,expiredRuleta,timeAttp,timeEmoji,timeEve,timeRuleta,timeMinar,timeCasino,expiredDayli,JsonDayli,addDayli,timeDayli,checkDayli,checkPescar,timePescar,addPescar,expiredPescar}
 = require('./Games/Js/mining.js')


  let _level = []
try {
  const data = JSON.parse(fs.readFileSync('./db/json/level.json', 'utf-8'))
  _level = Array.isArray(data) ? data : []
} catch (e) {
  _level = []
}

// auto-correção do arquivo se vier errado
if (!Array.isArray(_level)) {
  _level = []
  fs.writeFileSync('./db/json/level.json', JSON.stringify(_level, null, 2))
}


      


 //configurar ggrupos
const welkom = JSON.parse(fs.readFileSync('./settings/Grupo/Json/welkom.json')) 
const bngp = JSON.parse(fs.readFileSync('./settings/Grupo/Json/grupo.json'))
const Antipv = JSON.parse(fs.readFileSync('./settings/Grupo/Json/chat.json'))
const registro = JSON.parse(fs.readFileSync('./settings/Grupo/Json/registros.json')) 
const Exportion = JSON.parse(fs.readFileSync('./Games/Json/exportion.json'))
const Exportion1 = JSON.parse(fs.readFileSync('./Games/Json/exportion1.json'))
const Cuestions = JSON.parse(fs.readFileSync('./Games/Json/cuestions.json'))
              
   // 𝚃𝙸𝙼𝙴
const moment = require("moment-timezone") 
const time = moment.tz('America/Lima').format('DD/MM HH:mm:ss')
const horap = moment().format('HH')
var timeFt ='Boa 🙋'
if (horap >= '01' && horap <= '05') {
  timeFt = '*Bom dia* ✨'
} else if (horap >= '05' && horap <= '12') {
  timeFt = '*Bom dia* ☀️'
} else if (horap >= '12' && horap <= '18') {
  timeFt = '*Boa tarde* ⛅'
} else if (horap >= '18' && horap <= '23') {
  timeFt = '*Boa noite* 🌑'
} 



 //Configuraciones 
var { creador, owner, Bot, JpgBot, API_KEY_NAUFRA } = require("./settings/settings.json");        
const prefixo = ['/', './', '.', '?', '.#']// @ Prefijos
// DELETAR ARQUIVO..
function DLT_FL(file) {
try {
fs.unlinkSync(file);
} catch (error) {
}
}


const pairingCode = true;

const useMobile = process.argv.includes("--mobile")
const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
const question = (text) => new Promise((resolve) => rl.question(text, resolve))

function getGroupAdmins(participants) {
admins = []
for (let i of participants) {
if(i.admin == 'admin') admins.push(i.id)
if(i.admin == 'superadmin') admins.push(i.id)
}
return admins
}

async function startProo() {
  console.clear();
  console.log(banner.string);
  console.log(chalk.cyanBright("Charlotte 🔥 "));

  // Estado de sesión
  const { state, saveCreds } = await useMultiFileAuthState("./session");
  const { version, isLatest } = await fetchLatestVersion();
  const msgRetryCounterCache = new NodeCache();

  // Crear socket
  const sock = makeWASocket({
    
    version,
    logger: pino({ level: "silent" }),
    printQRInTerminal: false, // Desactivado para no mostrar QR
    browser: ["Ubuntu", "Chrome", "20.0.04"],
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, pino({ level: "fatal" }))
    },
    markOnlineOnConnect: true,
    generateHighQualityLinkPreview: true,
    msgRetryCounterCache,
    syncFullHistory: false,
  });
  sockGlobal = sock;
  // inicia o site (após o bot estar pronto, com sock disponível)
  try {
    if (!global.__WEB_STARTED__) {
      const { startWeb } = require('./web/server');
      const port = process.env.PORT ? Number(process.env.PORT) : 3000;
      startWeb({ sock, premiumPath, port });
      global.__WEB_STARTED__ = true;
      console.log('[WEB] Site iniciado.');
    }
  } catch (e) {
    console.log('[WEB] Não consegui iniciar o site:', e?.message || e);
  }

  // tenta esvaziar fila de avisos premium
  if (pendingPremiumNotices.size) {
    for (const [pid, exp] of pendingPremiumNotices.entries()) {
      await sendPremiumNotice(pid, exp);
      pendingPremiumNotices.delete(pid);
    }
  }


  // 🟢 Si no hay sesión registrada, generar el código de vinculación de 8 dígitos
  if (!sock.authState.creds.registered) {
    let number = await question(
      chalk.cyan("📱 número de WhatsApp com código de país (solo números): ")
    );
    rl.close();
    number = number.replace(/[^0-9]/g, "");

    if (!number) {
      console.log(chalk.red("❌ Número inválido."));
      process.exit(1);
    }

    console.log(chalk.yellow("⌛ Solicitando código de vinculación..."));
    try {
      const code = await sock.requestPairingCode(number);
      console.log(chalk.bgGreen.black("✅ CÓDIGO DE VINCULACIÓN:"), chalk.white(code));
    } catch (err) {
      console.error(chalk.red("❌ Error al generar código de vinculación:"), err.message);
      process.exit(1);
    }
  }

  // 🔄 Monitorear el estado de conexión
  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect } = update;

    if (connection === "close") {
      const reason = new Boom(lastDisconnect?.error)?.output?.statusCode;
      if (reason === DisconnectReason.loggedOut) {
        console.log(chalk.red("❌ Sesión cerrada. Borra la carpeta 'session' y vuelve a emparejar."));
      } else {
        console.log(chalk.yellow("⚠️ Conexión cerrada, reconectando..."));
        startProo();
      }
    } else if (connection === "open") {
      console.log(chalk.greenBright("✅ Conectado exitosamente"));
      const tmpDir = pathMod.join(__dirname, 'tmp');
      fs.rmSync(tmpDir, { recursive: true, force: true });
      fs.mkdirSync(tmpDir, { recursive: true });
    }
  });

  // Guardar credenciales cuando se actualicen
  sock.ev.on("creds.update", saveCreds);


// (Removido) startWeb duplicado — o WEB/API já inicia acima com proteção global.__WEB_STARTED__
    
               // 𝙲𝙾𝙽𝙴𝚇𝙸𝙾𝙽 
        // 𝙱𝙸𝙴𝙽𝚅𝙴𝙽𝙸𝙳𝙰 𝚈 𝙳𝙴𝚂𝙿𝙴𝙳𝙸𝙳𝙰 
const fs = require('fs')
const axios = require('axios')

sock.ev.on('group-participants.update', async (anu) => {
  try {
    const path = './settings/Grupo/Json/welkom.json'
    if (!fs.existsSync(path)) return

    let welkom = {}
    try {
      welkom = JSON.parse(fs.readFileSync(path, 'utf-8'))
    } catch {
      welkom = {}
    }

    // 🔹 verifica se o grupo tem boas-vindas ativado
    if (!welkom[anu.id] || !welkom[anu.id].ativo) return
    if (anu.action !== 'add') return

    const metadata = await sock.groupMetadata(anu.id)
    const grup = metadata.subject
    const mem = metadata.participants.length
    const num = anu.participants[0]

    // nome (fallback número)
    let pushname = num.split('@')[0]
    try {
      if (typeof sock.getName === 'function') pushname = await sock.getName(num)
    } catch {}

    // foto do perfil (fallback)
    let fotodapessoa = 'https://i.pinimg.com/736x/d9/05/82/d90582cd81e828c1119dbacb504fc1ef.jpg'
    try {
      const p = await sock.profilePictureUrl(num, 'image')
      if (p) fotodapessoa = p
    } catch {}

let fotoGrupo = 'https://i.pinimg.com/736x/d2/58/9c/d2589c9ddf0d92212e0fe73986eabf28.jpg'

try {
  const url = await sock.profilePictureUrl(anu.id, 'image')
  if (url) fotoGrupo = url
} catch {
  // se não tiver foto ou for privada, usa fallback
}
    // mensagem custom/padrão
    let mensagem
    if (welkom[anu.id].message) {
      mensagem = welkom[anu.id].message
        .replace(/@user/g, `@${num.split('@')[0]}`)
        .replace(/@grupo/g, grup)
        .replace(/@membros/g, String(mem))
    } else {
      mensagem = `
╔═══━━─⌬༓༒༓⌬─━━═══╗
🎉 *SEJA BEM-VINDO/A!* 🎉

🌟 @${num.split('@')[0]}, seja bem-vindo ao *${grup}*!
👥 Membros: ${mem}
╚═══━━─⌬༓༒༓⌬─━━═══╝
`
    }

    // ✅ API imagem (bemvindo2)
    const apiUrl =
      `https://ninx.fun/api/canvas/bemvindo2?` +
      `texto1=${encodeURIComponent(`membro: ${mem}`)}` +
      `&texto2=${encodeURIComponent(`@loserzinn`)}` +
      `&texto3=${encodeURIComponent('ao grupo')}` +
      `&texto4=${encodeURIComponent('bemvindo')}` +
      `&cor1=fff&cor2=fff` +
      `&avatar=${encodeURIComponent(fotodapessoa)}` +
      `&avatar2=${encodeURIComponent('https://i.pinimg.com/736x/2e/0b/dd/2e0bddd72edc7fd2932d285b2d9743f2.jpg')}` +
      `&fundo=${encodeURIComponent('https://i.pinimg.com/736x/30/c3/05/30c305ad8c91a17f2444281e32ffe500.jpg')}` +
      `&apikey=fuJe`

    // baixar a imagem como buffer (mais compatível que URL direta)
    const res = await axios.get(apiUrl, { responseType: 'arraybuffer' })
    const imgBuffer = Buffer.from(res.data)

    await sock.sendMessage(anu.id, {
      image: imgBuffer,
      caption: mensagem,
      mentions: [num]
    })

  } catch (e) {
    console.log('Erro no bem-vindo:', e)
  }
})
//Bienvenida y despedidas

sock.ev.on('creds.update', saveCreds)
sock.ev.on("messages.upsert",  () => { })

sock.ev.on('messages.upsert', async m => {
 try {
 const info = m.messages[0]
 if (!info.message) return 
 if (info.key && info.key.remoteJid == "status@broadcast") return
 const altpdf = Object.keys(info.message)
 const type = altpdf[0] == "senderKeyDistributionMessage" ? altpdf[1] == "messageContextInfo" ? altpdf[2] : altpdf[1] : altpdf[0]
const content = JSON.stringify(info.message)
const from = info.key.remoteJid
 var body = (type === 'conversation') ? info.message.conversation : (type == 'imageMessage') ? info.message.imageMessage.caption : (type == 'videoMessage') ? info.message.videoMessage.caption : (type == 'extendedTextMessage') ? info.message.extendedTextMessage.text : (type == 'buttonsResponseMessage') ? info.message.buttonsResponseMessage.selectedButtonId : (type == 'listResponseMessage') ? info.message.listResponseMessage.singleSelectReply.selectedRowId : (type == 'templateButtonReplyMessage') ? info.message.templateButtonReplyMessage.selectedId : ''

const budy = (type === 'conversation') ? info.message.conversation : (type === 'extendedTextMessage') ? info.message.extendedTextMessage.text : ''

var pes = (type === 'conversation' && info.message.conversation) ? info.message.conversation : (type == 'imageMessage') && info.message.imageMessage.caption ? info.message.imageMessage.caption : (type == 'videoMessage') && info.message.videoMessage.caption ? info.message.videoMessage.caption : (type == 'extendedTextMessage') && info.message.extendedTextMessage.text ? info.message.extendedTextMessage.text : ''

const numerodono = [
  `${owner}`
];


const verificarN = async(sla) => {
const [result] = await sock.onWhatsApp(sla)
if(result == undefined) {
enviar("Este usuário não existe no WhatsApp")
} else {
enviar(`${sla} Número existente no WhatsApp com  id: ${result.jid}`)
}
}
    
// Constantes is
 const isGroup = info.key.remoteJid.endsWith('@g.us')
const sender = isGroup ? info.key.participant: from
const groupMetadata = isGroup ? await sock.groupMetadata(from) : ''
const groupName = isGroup ? groupMetadata.subject : ''
const groupDesc = isGroup ? groupMetadata.desc : ''
const groupMembers = isGroup ? groupMetadata.participants || [] : [];
const nome = info.pushName ? info.pushName : ''
const groupAdmins = groupMembers.filter(p => p.admin);
const Sadm = isGroup ? getGroupAdmins(groupAdmins) :''
const messagesC = pes.slice(0).trim().split(/ +/).shift().toLowerCase()

// MULTIPREFIX + PARSER (não quebra comandos)
const removeAccents = (str) => String(str || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const prefixes = ['/', './', '.', '?', '.#'];

// normaliza strings
const bodyTrim = String(body || "").trim();
const budyLower = String(budy || bodyTrim).toLowerCase();

// match mais longo primeiro (ex: './' antes de '.')
const usedPrefix = prefixes
  .filter(Boolean)
  .map(p => String(p))
  .sort((a, b) => b.length - a.length)
  .find(p => budyLower.startsWith(p.toLowerCase()));

const isCmd = Boolean(usedPrefix);
// 🔒 Só responde/executa comandos se houver prefixo
if (!isCmd) {
  return;
}

const withoutPrefix = isCmd ? bodyTrim.slice(usedPrefix.length).trim() : bodyTrim;
const parts = withoutPrefix.length ? withoutPrefix.split(/\s+/) : [];

const comando = removeAccents((parts[0] || "").toLowerCase());
const args = parts.slice(1);
const argss = args;
const q = args.join(" ");
const text = q;

const mentions = (teks, memberr, id) => {
(id == null || id == undefined || id == false) ? sock.sendMessage(from, {text: teks.trim(), mentions: memberr}) : sock.sendMessage(from, {text: teks.trim(), mentions: memberr})}
const quoted = info.quoted ? info.quoted : info
const mime = (quoted.info || quoted).Mimetype || ""
const sleep = async (ms) => {return new Promise(resolve => setTimeout(resolve, ms))}
const pushname = info.pushName ? info.pushName : ''
const isBot = info.key.fromMe ? true : false
const senderNumber = sender.split("@")[0]
const BotNumber = sock.user.id.split(':')[0]+'@s.whatsapp.net'
const isOwner =  numerodono.includes(sender)


const isGroupAdmins = groupAdmins.some(admin => admin.id?.includes(sender));
const isBotGroupAdmins = esAdminFlexible(sock, groupAdmins.map(p => p.id));

function esAdminFlexible(sock, listaDeAdmins = []) {
  if (!sock?.authState?.creds?.me) return false;

  const botId = sock.authState.creds.me.id;   // ej: 51916525000:26@lid
  const botLid = sock.authState.creds.me.lid; // ej: 51916525000@lid

  const clean = (jid) => jid?.split(':')[0]; // elimina el ":26" si existe

  return listaDeAdmins.some(adminJid => {
    const adminBase = clean(adminJid);
    return (
      adminJid === botId ||
      adminJid === botLid ||
      adminJid === botId.replace(/:\d+/, '') || // compara sin ":xx"
      adminJid === botLid.replace(/:\d+/, '') ||
      adminBase === clean(botId) ||
      adminBase === clean(botLid)
    );
  });
}

const isUrl = (url) => { return url.match(new RegExp(/https?:\/\/(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&/=]*)/, 'gi')) }
const deviceType = info.key.id.length > 21 ? 'Android' : info.key.id.substring(0, 2) == '3A' ? 'IPhone' : 'WhatsApp web'
const options = { timeZone: 'America/Lima', hour12: false }
var data = new Date().toLocaleDateString('PE', { ...options, day: '2-digit', month: '2-digit', year: '2-digit' })
const hora = new Date().toLocaleTimeString('PE', options) 
const isLevelingOn = isGroup && Array.isArray(_leveling) ? _leveling.includes(from) : false
           // Constantes if nuevas
  const isPremium = premium.checkPremiumUser(sender, _premium)
const isBanGp = isGroup ? bngp.includes(from) : false
const isAntipv = Antipv.includes('activo')
const isReg = checkOfReg(sender)
const isAntilinkgp = isGroup ? antilinkgp.includes(from) : false
const isAntiLink = isGroup ? antilink.includes(from) : false
const coins = MoneyOfSender(sender)
 // 🟢 Sistema de encendido/apagado global del bot

const estadoPath = './settings/estadoBot.json'


if (!fs.existsSync(estadoPath)) {
  fs.writeFileSync(estadoPath, JSON.stringify({ activo: true }, null, 2))
}
let botActivo = JSON.parse(fs.readFileSync(estadoPath)).activo
function guardarEstadoBot(estado) {
  fs.writeFileSync(estadoPath, JSON.stringify({ activo: estado }, null, 2))
  botActivo = estado
}


//MODO ADMIN 

const modoAdminPath = './settings/Grupo/Json/modo_admin.json';
const modoAdminList = fs.existsSync(modoAdminPath) ? JSON.parse(fs.readFileSync(modoAdminPath)) : [];
const isModoAdmin = isGroup ? modoAdminList.includes(from) : false;

// EPICGAMES 
async function getEpicGames() {
try {

const { data } = await axios.get(
'https://epic-games-store-free-games.p.rapidapi.com/free',
{
params: { country: 'BR' },
headers: {
'x-rapidapi-key': '6e6739bedbmsh671d99355539a01p1d9748jsn68265b82360a',
'x-rapidapi-host': 'epic-games-store-free-games.p.rapidapi.com'
}
})

if (!data?.currentGames) return []

return data.currentGames

} catch (e) {
console.log('Erro Epic:', e.response?.data || e.message)
return []
}
}
async function sendEpicAuto(sock) {

const games = await getEpicGames()
if (!games.length) return

for (const groupId of Object.keys(epic)) {

if (!epic[groupId]?.active) continue

if (!epic[groupId].sent) epic[groupId].sent = []

for (const game of games) {

if (epic[groupId].sent.includes(game.id)) continue

let image = game.keyImages?.find(img => img.type === "OfferImageWide")?.url

let texto = `🎮 *NOVO JOGO GRÁTIS NA EPIC!*

🕹️ *${game.title}*

📝 ${game.description.substring(0, 200)}...`

if (image) {
await sock.sendMessage(groupId, {
image: { url: image },
caption: texto
})
} else {
await sock.sendMessage(groupId, { text: texto })
}

epic[groupId].sent.push(game.id)

}

}

fs.writeFileSync(epicPath, JSON.stringify(epic, null, 2))
}
function startEpicTimer(sock) {

if (epicTimer) return

epicTimer = setInterval(async () => {
await sendEpicAuto(sock)
}, 1000 * 60 * 60 * 6) // 6 horas

}

startEpicTimer(sock)

 // premium saver mensagem 
 fs.watchFile(premiumPath, async () => {
  try {
    const newPremium = JSON.parse(fs.readFileSync(premiumPath));

    const added = newPremium.filter(novo => 
      !oldPremium.some(old => old.id === novo.id)
    );

    for (const user of added) {
      try {
        await sock.sendMessage(user.id, {
         text: `✨ *PARABÉNS ${user.id.split('@')[0]}!*\n\nVocê agora é *PREMIUM* 👑\n\n⏳ Validade: ${new Date(user.expired).toLocaleDateString()}\n\n🔥 Aproveite todos os benefícios!\n\nGremory Company`
        });
      } catch (e) {
        console.log("Erro ao enviar msg:", e);
      }
    }

    oldPremium = [...newPremium];
    _premium = newPremium;

  } catch (e) {
    console.log("Erro:", e);
  }
});

// premium check

premium.expiredCheck(_premium, sock)

// PREMIUM //

function PremiumCmd(){
sock.sendMessage(from, {text: `*Me desculpe* ${pushname} 💔 *Somente usuários premium podem usar esse comando.*\n*Adquira seu premium usando .loja*`}, {quoted :info }) 

const reactionMessageCmd = {
    react: {
        text: "💔", 
        key: info.key
    }
}
const sendMsgBlockCmdP = sock.sendMessage(from, reactionMessageCmd)
}

function reagir(reagir){
const sendReaction = {
    react: {
        text: reagir, 
        key: info.key
    }
}
const sendReagir = sock.sendMessage(from, sendReaction)
}
const isPremiumbot = `${isPremium ? '✓' : '✕'}`
//


// play tikotk ne pai

async function baixarTikTokRapid(url) {
    const res = await axios.post(
        "https://tiktok-video-no-watermark2.p.rapidapi.com/",
        new URLSearchParams({ url }),
        {
            headers: {
                "content-type": "application/x-www-form-urlencoded",
                "x-rapidapi-host": "tiktok-video-no-watermark2.p.rapidapi.com",
                "x-rapidapi-key": `6e6739bedbmsh671d99355539a01p1d9748jsn68265b82360a`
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

// pesquisa de logo


async function pegarLogo(nomeEmpresa) {
    try {
        const res = await axios.get(
            "https://api.api-ninjas.com/v1/logo",
            {
                params: {
                    name: nomeEmpresa
                },
                headers: {
                    "X-Api-Key": "VrGhojSxDWaZ2Wp12w3wJQ==I4VV6i0BhXcFidZT"
                }
            }
        );

        if (!res.data || res.data.length === 0)
            return null;

        return {
            nome: res.data[0].name,
            imagem: res.data[0].image,
            ticker: res.data[0].ticker || null
        };

    } catch (err) {
        console.error("Erro API Ninja Logo:", err.response?.data || err.message);
        return null;
    }
}
// google search


async function googleSearch(query) {
  try {
    const res = await fetch(
      `https://api.apilayer.com/google_search?q=${encodeURIComponent(query)}`,
      {
        method: "GET",
        headers: {
          apikey: "hTtm5noMmptKP2xISr8lO52C14nl3At2"
        }
      }
    );

    const json = await res.json();

    if (!json.organic || json.organic.length === 0) {
      return null;
    }

    return json.organic.slice(0, 3); // top 3 resultados
  } catch (err) {
    console.error("Erro Google Search:", err);
    return null;
  }
}
// achar anime
const enviar = (texto) => {
 sock.sendMessage(from,{ text : texto }, {quoted : info})
 }
async function acharAnimeRapido(buffer) {
  const res = await fetch("https://api.trace.moe/search?cutBorders", {
    method: "POST",
    headers: {
      "Content-Type": "image/jpeg"
    },
    body: buffer
  });

  const data = await res.json();

  if (!data.result || data.result.length === 0) {
    return null;
  }

  const r = data.result[0];

  return {
    anilistId: r.anilist,
    episodio: r.episode,
    tempo: r.from.toFixed(1),
    similaridade: (r.similarity * 100).toFixed(1),
    preview: r.video
  };
}

async function akiStart() {
  const { data } = await axios.get("https://api.popcat.xyz/akinator/start")
  return data
}

async function akiAnswer(session, signature, answer) {
  const { data } = await axios.get("https://api.popcat.xyz/akinator/answer", {
    params: { session, signature, answer }
  })
  return data
}

async function akiGuess(session, signature) {
  const { data } = await axios.get("https://api.popcat.xyz/akinator/guess", {
    params: { session, signature }
  })
  return data
}
if (global.aki && global.aki.from === from && global.aki.player === sender) {
  const num = Number(budy)
  if (![1,2,3,4,5].includes(num)) return

  const res = await akiAnswer(global.aki.session, global.aki.signature, num - 1)

  if (res.progression >= 90) {
    const guess = await akiGuess(global.aki.session, global.aki.signature)
    enviar(`🎩 Estou pensando em: *${guess.name}*\n🖼️ ${guess.image}`)
    delete global.aki
    return
  }

  enviar(`❓ ${res.question}\n\n1️⃣ Sim\n2️⃣ Não\n3️⃣ Talvez\n4️⃣ Provavelmente\n5️⃣ Não sei`)
}

const downloadAndSaveMediaMessage = async (message, filename, attachExtension = true) => {
  let quoted = message.msg ? message.msg : message
  let mime = (message.msg || message).mimetype || ''

  let messageType = mime.split('/')[0].replace('application', 'document')
    ? mime.split('/')[0].replace('application', 'document')
    : mime.split('/')[0]

  const stream = await downloadContentFromMessage(quoted, messageType)

  let buffer = Buffer.from([])
  for await (const chunk of stream) buffer = Buffer.concat([buffer, chunk])

  // ✅ file-type compat (CJS + ESM)
  let type = null
  try {
    const { fileTypeFromBuffer } = require('file-type')
    type = await fileTypeFromBuffer(buffer)
  } catch {
    const ft = await import('file-type')
    type = await ft.fileTypeFromBuffer(buffer)
  }

  // fallback se não detectar
  const ext = type?.ext || 'bin'

  const filedesbug = `${Math.floor(Math.random() * 9999)}`
  const trueFileName = attachExtension ? `${filedesbug}.${ext}` : filename

  fs.writeFileSync(trueFileName, buffer)
  return trueFileName
}

 //rangos
const rangos = JSON.parse(fs.readFileSync('./settings/rangos.json'))
const YouN = levelOfsender(sender)
const Mlevel = rangos[YouN] || '🎖️𝐒𝐢𝐧 𝐑𝐚𝐧𝐠𝐨🎖️'

 // ======================
// LEVELING ENGINE PRO (v3)
// ======================

const LEVEL_DB_PATH = './db/json/level.json'

// cache em memória (já existe _level no seu código)
const levelingCooldown = global.levelingCooldown || (global.levelingCooldown = new Map())
const levelingLastMsgHash = global.levelingLastMsgHash || (global.levelingLastMsgHash = new Map())

// debounce de salvamento (evita travar com writeFileSync por mensagem)
global._levelingSaveTimer = global._levelingSaveTimer || null
function scheduleSaveLevelDb() {
  if (global._levelingSaveTimer) return
  global._levelingSaveTimer = setTimeout(() => {
    try {
      fs.writeFileSync(LEVEL_DB_PATH, JSON.stringify(_level, null, 2))
    } catch (e) {
      console.log("Erro salvando level DB:", e?.message || e)
    } finally {
      global._levelingSaveTimer = null
    }
  }, 12000) // no máx 1 save a cada 12s
}

// garante user
function getOrCreateLevelUser(jid) {
  let u = _level.find(x => x.id === jid)
  if (!u) {
    u = { id: jid, xp: 0, level: 1, msg: 0, lastGain: 0 }
    _level.push(u)
    scheduleSaveLevelDb()
  } else {
    // compat: se faltar campo
    if (typeof u.xp !== 'number') u.xp = 0
    if (typeof u.level !== 'number') u.level = 1
    if (typeof u.msg !== 'number') u.msg = 0
    if (typeof u.lastGain !== 'number') u.lastGain = 0
  }
  return u
}

// curva de XP: suave no início e cresce bem no late game
// (profissional: cresce ~quadrático + linear)
function xpNeeded(level) {
  const base = 120
  const linear = 55 * level
  const quad = 18 * level * level
  return Math.floor(base + linear + quad)
}
function progressBar(current, total, size = 12) {
  total = Math.max(1, total)
  current = Math.max(0, Math.min(current, total))

  const filled = Math.round((current / total) * size)
  const empty = size - filled

  return '▰'.repeat(filled) + '▱'.repeat(empty)
}
// patentes em faixas (limpo e sem 200 else if)
function getPatente(level) {
  if (level >= 150) return '🛐 Mestre Sazon 🛐'
  if (level >= 100) return '👑 Lenda'
  if (level >= 70)  return '🔥 Elite'
  if (level >= 50)  return '🛐 Grande Mestre 🛐'
  if (level >= 41)  return '🕴 God V'
  if (level >= 36)  return '🕴 God I'
  if (level >= 31)  return '🔮 Mítico'
  if (level >= 26)  return '🐂 Mestre'
  if (level >= 21)  return '💎 Diamante'
  if (level >= 16)  return '🏆 Campeão'
  if (level >= 11)  return '🥇 Ouro'
  if (level >= 6)   return '🥈 Prata'
  return '🥉 Bronze'
}

// ganho XP baseado em tipo + anti-farm
function calcXpGain({ isText, isImage, isVideo, isAudio, isSticker }) {
  // base por ação
  let xp = 0

  if (isSticker) xp += 2
  if (isText) xp += 6
  if (isImage) xp += 7
  if (isAudio) xp += 7
  if (isVideo) xp += 9

  // aleatório pequeno (não quebra balance)
  xp += Math.floor(Math.random() * 4) // 0..3

  // clamp (segurança)
  if (xp < 2) xp = 2
  if (xp > 14) xp = 14

  return xp
}

// anti-spam por repetição: mesma msg repetida não dá XP
function simpleHash(str) {
  str = String(str || '').trim().toLowerCase()
  if (!str) return ''
  // hash simples suficiente p/ anti-farm
  let h = 0
  for (let i = 0; i < str.length; i++) h = ((h << 5) - h) + str.charCodeAt(i)
  return String(h)
}

/**
 * Aplica leveling para a mensagem atual.
 * - cooldown por user
 * - anti repetição
 * - multi-level-up
 * - salva em batch
 */
const isText = typeof budy === 'string' && budy.trim().length > 0
async function applyLeveling({
  from,
  sender,
  budy,
  info,
  sock,
  isGroup,
  isLevelingOn,
  isOwner,
  isGroupAdmins,
  isPremium,
  isCmd,
  isText,
  isImage,
  isVideo,
  isAudio,
  isSticker
}) {
  if (!isGroup || !isLevelingOn) return

  // Se você quiser: não contar mensagens de comandos.
  // (recomendado: comando não deveria dar XP)
  if (isCmd) return

  const now = Date.now()

  // cooldown (anti-farm): 25s por usuário por grupo
  const key = `${from}:${sender}`
  const last = levelingCooldown.get(key) || 0
  if (now - last < 25000) return

  // anti repetição: mesma mensagem repetida não dá XP
  const hash = simpleHash(budy)
  const lastHash = levelingLastMsgHash.get(key)
  if (hash && hash === lastHash) return

  levelingCooldown.set(key, now)
  if (hash) levelingLastMsgHash.set(key, hash)

  const user = getOrCreateLevelUser(sender)
  user.msg += 1

  // ganho base
  let gained = calcXpGain({ isText, isImage, isVideo, isAudio, isSticker })

  // bônus premium/admin/owner (pequeno e controlado)
  if (isOwner) gained += 3
  else if (isPremium) gained += 2
  else if (isGroupAdmins) gained += 1

  // clamp final
  if (gained > 18) gained = 18

  user.xp += gained
  user.lastGain = now

  // multi-level-up (se acumulou XP, sobe vários)
  let ups = 0
  while (user.xp >= xpNeeded(user.level)) {
    user.xp -= xpNeeded(user.level)
    user.level += 1
    ups += 1
    if (ups >= 10) break // segurança
  }

  scheduleSaveLevelDb()

  if (ups > 0) {
    // REP mais “realista”
    const repadd = Math.floor(Math.random() * 5) + 1
    addRep(sender, repadd)

    const patente = getPatente(user.level)

    await sock.sendMessage(from, {
      text:
`✕━━━━⊱ 「🎊  𖠌 LEVEL UP 𖠌  🎊」━━━━✕

‣ *Nome:* @${sender.split("@")[0]}
‣ *Subiu:* +${ups} level(s)
‣ *Level:* ${user.level}
‣ *XP:* ${user.xp} / ${xpNeeded(user.level)}
‣ *REP:* +${repadd}
‣ *Patente:* ${patente}

✕━━━━⊱ 「Charlotte Gremory」━━━━✕`,
      mentions: [sender]
    }, { quoted: info })
  }
}

//======(JOGO-DA-VELHA)=======(Função)===\\

const cmde = budy.toLowerCase().split(" ")[0] || "";
let arrNum = ["1","2","3","4","5","6","7","8","9"];

if (fs.existsSync(`./db/tictactoe/db/${from}.json`)) {
const boardnow = setGame(`${from}`);

if (budy == "Cex") return enviar("why");

if (budy.toLowerCase() == "s" || budy.toLowerCase() == "sim" || budy.toLowerCase() == "ok") {
if (boardnow.O == sender) {
if (boardnow.status) return enviar(`O jogo já começou antes!`);

const matrix = boardnow._matrix;
boardnow.status = true;

fs.writeFileSync(`./db/tictactoe/db/${from}.json`,
JSON.stringify(boardnow, null, 2)
);

const chatAccept = `*🎮Ꮐ̸Ꭺ̸Ꮇ̸Ꭼ̸ Ꭰ̸Ꭺ̸ Ꮩ̸Ꭼ̸Ꮮ̸Ꮋ̸Ꭺ̸🕹️*

❌ : @${boardnow.X.split("@")[0]}
⭕ : @${boardnow.O.split("@")[0]}

*Você começa:* @${(boardnow.turn == "X" ? boardnow.X : boardnow.O).split("@")[0]}

${matrix[0][0]}  ${matrix[0][1]}  ${matrix[0][2]}
${matrix[1][0]}  ${matrix[1][1]}  ${matrix[1][2]}
${matrix[2][0]}  ${matrix[2][1]}  ${matrix[2][2]}
`;

sock.sendMessage(from, {
text: chatAccept,
mentions: [boardnow.X, boardnow.O]
}, { quoted: info });
}
}

else if (budy.toLowerCase() == "n" || budy.toLowerCase() == "não" || budy.toLowerCase() == "no") {
if (boardnow.O == sender) {
if (boardnow.status) return enviar(`O jogo já começou!`);

fs.unlinkSync(`./db/tictactoe/db/${from}.json`);

sock.sendMessage(from, {
text: `@${boardnow.X.split("@")[0]} *_Infelizmente seu oponente não aceitou o desafio ❌😕_*`,
mentions: [boardnow.X]
}, { quoted: info });
}
}
}

if (arrNum.includes(cmde)) {
const boardnow = setGame(`${from}`);
if (!boardnow.status) return enviar(`*Seu oponente ainda não aceitou jogar com você*`);

if ((boardnow.turn == "X" ? boardnow.X : boardnow.O) != sender) return;

const moving = validmove(Number(budy), `${from}`);
const matrix = moving._matrix;

if (moving.isWin) {
if (moving.winner == "SERI") {
const chatEqual = `*🎮Ꮐ̸Ꭺ̸Ꮇ̸Ꭼ̸ Ꭰ̸Ꭺ̸ Ꮩ̸Ꭼ̸Ꮮ̸Ꮋ̸Ꭺ̸🕹️*

Jogo termina empatado 😐
`;
enviar(chatEqual);
fs.unlinkSync(`./db/tictactoe/db/${from}.json`);
return;
}

const abt = Math.ceil(Math.random() + 4000);
const dinheirovelha = Math.floor(Math.random() * 5000);
const winnerJID = moving.winner == "O" ? moving.O : moving.X;
const looseJID = moving.winner == "O" ? moving.X : moving.O;

const chatWon = `*🎮Ꮐ̸Ꭺ̸Ꮇ̸Ꭼ̸ Ꭰ̸Ꭺ̸ Ꮩ̸Ꭼ̸Ꮮ̸Ꮋ̸Ꭺ̸🕹️*

*Jogo ganho por @${winnerJID.split("@")[0]} e a premiação é ${dinheirovelha} de rupias e ${abt} de xp* 😎👑
`;

addkoin(winnerJID, dinheirovelha);
addLevelingXp(winnerJID, abt);

sock.sendMessage(from, {
text: chatWon,
mentions: [winnerJID]
}, { quoted: info });

setTimeout(() => {
if (fs.existsSync("./db/tictactoe/db/" + from + ".json")) {
fs.unlinkSync("./db/tictactoe/db/" + from + ".json");
enviar(`*🕹️JOGO DA VELHA RESETADO...🕹️*`);
}
}, 2000000);

fs.unlinkSync(`./db/tictactoe/db/${from}.json`);
}

else {
const chatMove = `*🎮Ꮐ̸Ꭺ̸Ꮇ̸Ꭼ̸ Ꭰ̸Ꭺ̸ Ꮩ̸Ꭼ̸Ꮮ̸Ꮋ̸Ꭺ̸🕹️*

❌ : @${moving.X.split("@")[0]}
⭕ : @${moving.O.split("@")[0]}

Sua vez : @${(moving.turn == "X" ? moving.X : moving.O).split("@")[0]}

${matrix[0][0]}  ${matrix[0][1]}  ${matrix[0][2]}
${matrix[1][0]}  ${matrix[1][1]}  ${matrix[1][2]}
${matrix[2][0]}  ${matrix[2][1]}  ${matrix[2][2]}
`;

sock.sendMessage(from, {
text: chatMove,
mentions: [moving.X, moving.O]
}, { quoted: info });
}
}


 
 const Rrxp = Rxp(sender)
 const Crxp = xpOfsender(sender)
 var Mrxp ;
 if(Crxp <= Rrxp + 50){
 var Mrxp = '*▒▒▒▒▒▒▒▒▒▒ 0%*'
 }else if(Crxp <= Rrxp + 100){
 var Mrxp = '*█▒▒▒▒▒▒▒▒▒ 10%*'
 }else if(Crxp <= Rrxp + 200){
 var Mrxp = '*██▒▒▒▒▒▒▒▒ 20%*'
 }else if(Crxp <= Rrxp + 300){
 var Mrxp = '*███▒▒▒▒▒▒▒ 30%*'
 } else if(Crxp <= Rrxp + 400){
 var Mrxp = '*████▒▒▒▒▒▒ 40%*'
 }else if(Crxp <= Rrxp + 500){
 var Mrxp = '*█████▒▒▒▒▒ 50%*'
 }else if(Crxp <= Rrxp + 600){
 var Mrxp = '*██████▒▒▒▒ 60%*'
 }else if(Crxp <= Rrxp + 700){
 var Mrxp = '*███████▒▒▒ 70%*'
 }else if(Crxp <= Rrxp + 800){
 var Mrxp = '*████████▒▒ 80%*'
 }else if(Crxp <= Rrxp + 999){
 var Mrxp = '*█████████▒ 90%*'
 } else if(Crxp >= Rrxp + 1000){
 var Mrxp = '*██████████ 100%*'
 }
 
             // 𝙽iveles
 // Constantes if
 const isImage = type == "imageMessage"
const isVideo = type == "videoMessage"
const isAudio = type == "audioMessage"
const isSticker = type == "stickerMessage"
const isContact = type == "contactMessage"
const isLocation = type == "locationMessage"
const isProduct = type == "productMessage"
const isMedia = (type === "imageMessage" || type === "videoMessage" || type === "audioMessage") 
typeMessage = body.substr(0, 50).replace(/\n/g, "")
if (isImage) typeMessage = "Image"
else if (isVideo) typeMessage = "Video"
else if (isAudio) typeMessage = "Audio"
else if (isSticker) typeMessage = "Sticker"
else if (isContact) typeMessage = "Contact"
else if (isLocation) typeMessage = "Location"
else if (isProduct) typeMessage = "Product"
const isQuotedMsg = type === "extendedTextMessage" && content.includes("textMessage")
const isQuotedImage = type === "extendedTextMessage" && content.includes("imageMessage")
const isQuotedVideo = type === "extendedTextMessage" && content.includes("videoMessage")
const isQuotedDocument = type === "extendedTextMessage" && content.includes("documentMessage")
const isQuotedAudio = type === "extendedTextMessage" && content.includes("audioMessage")
const isQuotedSticker = type === "extendedTextMessage" && content.includes("stickerMessage")
const isQuotedContact = type === "extendedTextMessage" && content.includes("contactMessage")
const isQuotedLocation = type === "extendedTextMessage" && content.includes("locationMessage")
const isQuotedProduct = type === "extendedTextMessage" && content.includes("productMessage")


const getFileBuffer = async (mediakey, MediaType) => {
const stream = await downloadContentFromMessage(mediakey, MediaType)
let buffer = Buffer.from([])
for await(const chunk of stream) {
buffer = Buffer.concat([buffer, chunk]) }
return buffer}



//funcion para mencionar 

const obtenerMencionado = (info) => {
    const context = info.message?.extendedTextMessage?.contextInfo
        || info.message?.contextInfo
        || null;

    if (context?.mentionedJid && context.mentionedJid.length > 0) {
        return context.mentionedJid[0];
    }

    if (context?.participant) {
        return context.participant;
    }

    return null;
};


     //  Time
const runtime = function(seconds) {
    
    seconds = Number(seconds);
    const days = Math.floor(seconds / (3600 * 24));
    const hours = Math.floor((seconds % (3600 * 24)) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = Math.floor(seconds % 60); // Utilizando Math.floor() para asegurar que los segundos sean enteros
    const parts = [];    
    if (days > 0) {
        parts.push(days + (days === 1 ? " 𝙳𝙸𝙰" : " 𝙳𝙸𝙰𝚂"));
    }
    if (hours > 0) {
        parts.push(hours + (hours === 1 ? " 𝙷𝙾𝚁𝙰" : " 𝙷𝙾𝚁𝙰𝚂"));
    }
    if (minutes > 0) {
        parts.push(minutes + (minutes === 1 ? "  𝙼𝙸𝙽𝚄𝚃𝙾" : " 𝙼𝙸𝙽𝚄𝚃𝙾𝚂"));
    }
   if (remainingSeconds > 0) {
    parts.push(remainingSeconds + (remainingSeconds === 1 ? " 𝚂𝙴𝙶𝚄𝙽𝙳𝙾" : " 𝚂𝙴𝙶𝚄𝙽𝙳𝙾𝚂"));
    }    
    return parts.join(', ');
}

  // Respuesta
     const respuesta = {
  admin: "『 🚫 não é um adm 』",
  botadmin: "『 ⚠️ o bot deve ser adm 』",
  grupos: "『 💬 somente em grupos 』",
  vacio: "『 ❓ escreva alguma coisa 』",
  miowner: "『 ⛔ não é meu dono 』",

 registro: `
╔═━━━✦ REGISTRO ✦━━━═╗
📜 Você ainda não possui cadastro.

🖊️ Para se registrar, utilize:
➤ /reg

Após isso, todos os comandos
serão liberados para você.
╚═━━━✦━━━━━━━━✦━━━═╝

`,

  yaregistro: `
━━━━━━━━━━━━━━━━━━
✅ CADASTRO ENCONTRADO

Você já possui um cadastro ativo.
Pode continuar usando os comandos.

━━━━━━━━━━━━━━━━━━

`,

  coins: `『 💰 ᴄᴏɪɴs ɪɴsᴜғɪᴄɪᴇɴᴛᴇs @${sender.split('@')[0]} 』`
}

 
   // Verificados
 const selou = {key : {participant : '0@s.whatsapp.net'},message : {contactMessage : {displayName : `${pushname}`}}};
 
  // Funciones para crear códigos de 6 Digitos
  
  function generarCodigo() {
    const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let codigo = '';
    for (let i = 0; i < 6; i++) {
        const indice = Math.floor(Math.random() * caracteres.length);
        codigo += caracteres.charAt(indice);
    }
    return codigo;
}
function getQuotedMessage(info) {
  const msg = info.message || {};
  // pega qualquer "container" possível
  const container =
    msg.extendedTextMessage ||
    msg.conversation ||
    msg.imageMessage ||
    msg.videoMessage ||
    msg.documentMessage ||
    msg.buttonsResponseMessage ||
    msg.templateButtonReplyMessage ||
    msg.listResponseMessage ||
    msg.messageContextInfo ||
    null;

  // quando for conversation (string), não tem contextInfo
  const contextInfo = container?.contextInfo || msg.extendedTextMessage?.contextInfo;

  // casos viewOnce
  const viewOnce =
    msg.viewOnceMessageV2?.message ||
    msg.viewOnceMessage?.message ||
    null;

  const contextInfoVO = viewOnce?.extendedTextMessage?.contextInfo;

  return (contextInfo?.quotedMessage || contextInfoVO?.quotedMessage) || null;
}

function getQuotedSticker(info) {
  const quoted = getQuotedMessage(info);
  // quoted pode vir encapsulado também
  const q =
    quoted?.stickerMessage ||
    quoted?.viewOnceMessageV2?.message?.stickerMessage ||
    quoted?.viewOnceMessage?.message?.stickerMessage ||
    null;

  return q;
}

function isAnimatedSticker(stickerMsg) {
  return !!(stickerMsg?.isAnimated || stickerMsg?.isAnimatedSticker);
}
 // MENSAJES EN CONSOLA
 
// comando pv
if (!isGroup && isCmd) console.log( '\n  ╔─━━━━ ', color(' 𝗖𝗠𝗗 「 𝗨𝗦𝗨𝗔𝗥𝗜𝗢 」','blue'), '━━━━─╗','\n',
color(' GRUPO :','lime'),color(groupName,'cyan'),'\n',
color(' NOME :','lime'),color(pushname,'cyan'),'\n',
color(' COMANDO :','lime'),color(comando,'cyan'),'\n',
color(' HORA :','lime'),color(hora,'cyan'),'\n',
color(' DATAS :','lime'),color(data,'cyan'),'\n',color(' ╚─━━━━━━ '),color ('𝘿𝙖𝙧𝙠 𝙂𝙧𝙚𝙢𝙤𝙧𝙮','red'), '━━━━━─╝')

//pv
if (!isCmd && !isGroup) console.log( '\n  ╔─━━━━━', color(' 𝗖𝗛𝗔𝗧 「 𝗕𝗢𝗧 」','blue'), '━━━━━─╗','\n',
color(' GRUPO :','lime'),color(groupName,'cyan'),'\n',
color(' NOME :','lime'),color(pushname,'cyan'),'\n',
color(' MENSAGEM :','lime'),color(budy,'cyan'),'\n',
color(' HORA :','lime'),color(hora,'cyan'),'\n',
color(' DATA :','lime'),color(data,'cyan'),'\n',color(' ╚─━━━━━━━━ '),color ('【✔】 ','red'), '━━━━━━━━━─╝')

//comando grupo
if (isCmd && isGroup) console.log( '\n  ╔─━━━ ', color('  𝗖𝗠𝗗「 𝗨𝗦𝗨𝗔𝗥𝗜𝗢 」','blue'), '━━━─╗','\n',
color(' GRUPO :','lime'),color(groupName,'cyan'),'\n',
color(' NOME :','lime'),color(pushname,'cyan'),'\n',
color(' COMANDO :','lime'),color(comando,'cyan'),'\n',
color(' HORA :','lime'),color(hora,'cyan'),'\n',
color(' DATA :','lime'),color(data,'cyan'),'\n',color(' ╚─━━━━━━ '),color ('𝘿𝙖𝙧𝙠 𝙂𝙧𝙚𝙢𝙤𝙧𝙮','red'), '━━━━━─╝')

//mensaje grupo
if (!isCmd && isGroup) console.log( '\n  ╔─━━━━━', color(' 𝗖𝗛𝗔𝗧「 𝗕𝗢𝗧 」','blue'), '━━━━━─╗','\n',
color(' GRUPO :','lime'),color(groupName,'cyan'),'\n',
color(' NOME :','lime'),color(pushname,'cyan'),'\n',
color(' MENSAGEM','lime'),color(budy,'cyan'),'\n',
color(' HORA :','lime'),color(hora,'cyan'),'\n',
color(' DATA :','lime'),color(data,'cyan'),'\n',color(' ╚─━━━━━━━━━ '),color ('【✔】 ','red'), '━━━━━━━━━─╝')
   
  
expiredClaim();
expiredMinar()
expiredAttp()
expiredEmoji()
expiredEve()
expiredDayli()
expiredPescar()
expiredRuleta()
//ban grupo
if(isBanGp) {
return
}
      // antiprivado
if(isAntipv && !isGroup && !isOwner){
sock.updateBlockStatus(sender, 'block')
}

// INICIO DE COMANDOS
//solo funciona si está activado el bot
// Si el grupo está en modo admin y el usuario no es admin ni owner, se bloquea su acceso
if (isModoAdmin && !isGroupAdmins && !isOwner) return;
if (!botActivo && !isOwner) return

// ======================
// LEVELING (AUTO XP)
// ======================
try {
  await applyLeveling({
    from,
    sender,
    budy,
    info,
    sock,
    isGroup,
    isLevelingOn,
    isOwner,
    isGroupAdmins,
    isPremium,
    isCmd,
    isText,
    isImage,
    isVideo,
    isAudio,
    isSticker
  })
} catch (e) {
  console.log('Erro no leveling:', e?.message || e)
}

switch(comando) {
//Comandos owner


  

    case 'menu':
case 'help': {
  if (!isReg) return enviar(respuesta.registro)
   result = fs.readFileSync(`./Gremory/media/menu.ogg`)
   sock.sendMessage(from, { audio: result, mimetype: 'audio/mp4', ptt: true }, { quoted: info })   
  {
    var saldo = MoneyOfSender(sender)
const Xp = xpOfsender(sender)
const Mnv = levelOfsender(sender)
const Rxxp = Rxp(sender)
const myrep2 = repUser(sender)
const Xpnull = Rxxp - 1000
if(Xp === null) return addXp(sender,Xpnull)
let timestamp = speed()
let latensi = speed() - timestamp
uptime = process.uptime()
  menuzinho = ` 
    ╭━━━━━━━━━━━━━━━━━━  ⪩
    ┃ ╭━ *Chalotte Gremory* 🇧🇷
    ┃ ┃
    ┃ ┃ ⪧ *Prefixo:*『/』
    ┃ ┃ ⪧ *Hora:* *${time}
    ┃ ┃ ⪧ *Hoje:* *${data}
    ┃ ┃ ⪧ *Velocidade:* ${latensi.toFixed(4)} seg
    ┃ ┃ 
    ┃ ╰━━━━━━━━⊷
    ╰━━━━━━━━━━━━━━━━━━  ⪨
    ╭━━━━━━━━━━━━━━━━━━  ⪩
    ┃ ╭━ *${pushname}* 🇧🇷
    ┃ ┃
    ┃ ┃ ⪧👑  *Reputação*  »  ${myrep2}
    ┃ ┃ ⪧💰  *𝐃inheiro* ₹${saldo} 𝐑𝐮𝐩𝐢𝐚𝐬
    ┃ ┃ ⪧📈  *Nivel* ${Mnv} ➜ ${Mnv + 1}
    ┃ ┃ ⪧📚  *EXP* ${Xp} / ${Rxxp + 1000}
    ┃ ┃ 
    ┃ ╰━━━━━━━━⊷
    ╰━━━━━━━━━━━━━━━━━━  ⪨
  
    ╭━━━━━━━━━━━━━━━━━━  ⪩
    ┃ ╭━ 🎟️ *⌥FIGURINHAS⌥* 🎟️
    ┃ ┃ ⪧ /Figu
    ┃ ┃ ⪧ /Toimg
    ┃ ┃ ⪧ /Togif
    ┃ ┃ ⪧ /Rename
    ┃ ╰━━━━━━━━⊷
    ╰━━━━━━━━━━━━━━━━━━  ⪨
    ╭━━━━━━━━━━━━━━━━━━  ⪩
    ┃ ╭━ 🎵 *⌥DOWNLOADSs⌥* 🎵
    ┃ ┃ ⪧ /Play [nome]
    ┃ ┃ ⪧ /Tiktok [link]
    ┃ ┃ ⪧ /Insta [link]
    ┃ ┃ ⪧ /pinterest [link]
    ┃ ╰━━━━━━━━⊷
    ╰━━━━━━━━━━━━━━━━━━  ⪨
    ╭━━━━━━━━━━━━━━━━━━  ⪩
    ┃ ╭━ 🎮 *⌥DIVERSÃO⌥* 🎮
    ┃ ┃ ⪧ /Slot [valor]
    ┃ ┃ ⪧ /Apostar [valor]
    ┃ ┃ ⪧ /velha [@]
    ┃ ┃ ⪧ /Minerar [valor]
    ┃ ╰━━━━━━━━⊷
    ╰━━━━━━━━━━━━━━━━━━  ⪨
    ╭━━━━━━━━━━━━━━━━━━  ⪩
    ┃ ╭━ 💵 *⌥ECONOMIA⌥* 💵
    ┃ ┃ ⪧ /saldo
    ┃ ┃ ⪧ /pix
    ┃ ┃ ⪧ /Daily
    ┃ ┃ ⪧ /Minerar
    ┃ ┃ ⪧ /Perfil 
    ┃ ┃ ⪧ /Pescar         
    ┃ ╰━━━━━━━━⊷
    ╰━━━━━━━━━━━━━━━━━━  ⪨
    ╭━━━━━━━━━━━━━━━━━━  ⪩
    ┃ ╭━ 🔥 *⌥RANKINGS⌥* 🔥
    ┃ ┃ ⪧ /Rep
    ┃ ┃ ⪧ /Rank
    ┃ ┃ ⪧ /Rankcoins
    ┃ ┃ ⪧ /Ranknivel
    ┃ ╰━━━━━━━━⊷
    ╰━━━━━━━━━━━━━━━━━━  ⪨
    ╭━━━━━━━━━━━━━━━━━━  ⪩
    ┃ ╭━ 🔥 *⌥AUDIO⌥* 🔥
    ┃ ┃ ⪧ /Tomp3 [marque o video]
    ┃ ╰━━━━━━━━⊷
    ╰━━━━━━━━━━━━━━━━━━  ⪨
    ╭━━━━━━━━━━━━━━━━━━  ⪩
    ┃ ╭━ 🖼️ *⌥UTILIDADES⌥* 🖼️
    ┃ ┃ ⪧ /Calcular 
    ┃ ┃ ⪧ /Nick [texto]
    ┃ ┃ ⪧ /logo [empresa]
    ┃ ┃ ⪧ /encurtalink [link]    
    ┃ ╰━━━━━━━━⊷
    ╰━━━━━━━━━━━━━━━━━━  ⪨
    ╭━━━━━━━━━━━━━━━━━━  ⪩
    ┃ ╭━ 👮 *⌥MODERAÇÃO⌥* 👮
    ┃ ┃ ⪧ /Antilink [1\0]
    ┃ ┃ ⪧ /Ping
    ┃ ┃ ⪧ /Ban  
    ┃ ┃ ⪧ /Bemvindo [1\0]
    ┃ ┃ ⪧ /Todos
    ┃ ┃ ⪧ /Anuncio
    ┃ ┃ ⪧ /Marcar 
    ┃ ┃ ⪧ /Settexto [texto]   
    ┃ ┃ ⪧ /leveling [on/off]    
    ┃ ┃ ⪧ /Modoadmin [1/0] 
    ┃ ┃ ⪧ /hidetag [texto]   
    ┃ ╰━━━━━━━━⊷
    ╰━━━━━━━━━━━━━━━━━━  ⪨
    ╔━⊱ 🛒 *「 DONO 」🛒*━━✕
    ┃ ⪧ۣ .Boton
    ┃ ⪧ۣ .Botoff
    ┃ ⪧ۣ .Antiprivado [on/off]
    ┃ ⪧ۣ .Open
    ┃ ⪧ۣ .Reiniciar
    ┃ ⪧ۣ .Bangp 
    ┃ ⪧ۣ .Desbangp    
    ┗━━━━━━━━━━━━✕`
sock.sendMessage(from, { image: { url: './gremory/fotos/menu.jpg' }, caption: menuzinho }, { quoted: info })
}
}
break;

case 'boton': 
case 'botonon':
case 'encenderbot':
  if (!isOwner) return enviar(respuesta.miowner)
  if (botActivo) return enviar('✅ ja estou ligada')
  guardarEstadoBot(true)
  enviar('🤖 O bot acaba de ser *LIGADO* e voltara a responder comandos.')
break

case 'botoff':
case 'apagabot':
case 'offbot':
  if (!isOwner) return enviar(respuesta.miowner)
  if (!botActivo) return enviar('⚠️ Ja estou desligada')
  guardarEstadoBot(false)
  enviar('😴  O bot acaba de ser *DESLIGADO* e voltara não ira responder comandos.')
break
//case 'tm2':
  //if (!isOwner) return enviar(respuesta.miowner)
  //var chatIds = [];
  //try {
   // var data = fs.readFileSync('./db/json/bemvindo2.json');
   // chatIds = JSON.parse(data);
 // } catch (error) {
  //  console.error('Erro ao ler o arquivo JSON:', error);
  //  return;
 // }
 // var count = 0;
 // var interval = 1 * 60 * 1000; // 1 minutos em milissegundos
 // for (var chatId of chatIds) { 
 //   await sleep(1500);
  //  var avitm = `*Galera estou em funcionamento novamente, então vim fazer esse comunicado e convidar vocês pro meu grupo*
//https://chat.whatsapp.com/BfmXjTP7OmF86MLMN8J1P6\n`;
 //  sock.sendMessage(chatId, { image: { url: './gremory/fotos/menu.jpg' }, caption: avitm }, { quoted: info })
  //  count++;
  //  if (count >= 10) {
   //   console.log("Esperando 1 minutos...");
   //   await sleep(interval);
   //   count = 0;
  //  }
 // }
 // enviar(`Transmissão enviada com sucesso para ${chatIds.length} chats.`);
 // break;

case 'antiprivado':
case 'antipv': {
if(!isOwner) return enviar(respuesta.miowner)

const antipvPath = './settings/Grupo/Json/chat.json'

if(args[0] === 'on') {
  if(isAntipv) return enviar('o anti-privado ja estava ativo')
  Antipv.push('activo')
  fs.writeFileSync(antipvPath, JSON.stringify(Antipv, null, 2))
  return enviar('Anti-privado ativado com sucesso')
}

if(args[0] === 'off') {
  if(!isAntipv) return enviar('o anti-privado ja estava desativado')
  const idx = Antipv.indexOf('activo')
  if(idx !== -1) Antipv.splice(idx, 1)
  fs.writeFileSync(antipvPath, JSON.stringify(Antipv, null, 2))
  return enviar('Anti-privado desativado com sucesso')
}

return enviar('on para ativar e off para desativar')
}
break

case 'rvisu': case 'revelarvisu': case 'open':
    if(!isOwner) return enviar(respuesta.miowner)
    enviar('🥱')
    try{    
        if(JSON.stringify(info).includes("videoMessage")) {
            var vio = info.message?.extendedTextMessage?.contextInfo?.quotedMessage
            var viewImage = vio?.imageMessage || info.message?.imageMessage || vio?.viewOnceMessageV2?.message?.imageMessage || info.message?.viewOnceMessageV2?.message?.imageMessage || info.message?.viewOnceMessage?.message?.imageMessage || vio?.viewOnceMessage?.message?.imageMessage
            var viewVideo = vio?.videoMessage || info.message?.videoMessage || vio?.viewOnceMessageV2?.message?.videoMessage || info.message?.viewOnceMessageV2?.message?.videoMessage || info.message?.viewOnceMessage?.message?.videoMessage || vio?.viewOnceMessage?.message?.videoMessage
            viewVideo.viewOnce = false
            viewVideo.video = {url: viewVideo.url}
            viewVideo.caption += "O video foi revelado*"
            sock.sendMessage(from, viewVideo)
        } else {
            var vio = info.message?.extendedTextMessage?.contextInfo?.quotedMessage
            var viewImage = vio?.imageMessage || info.message?.imageMessage || vio?.viewOnceMessageV2?.message?.imageMessage || info.message?.viewOnceMessageV2?.message?.imageMessage || info.message?.viewOnceMessage?.message?.imageMessage || vio?.viewOnceMessage?.message?.imageMessage
            var viewVideo = vio?.videoMessage || info.message?.videoMessage || vio?.viewOnceMessageV2?.message?.videoMessage || info.message?.viewOnceMessageV2?.message?.videoMessage || info.message?.viewOnceMessage?.message?.videoMessage || vio?.viewOnceMessage?.message?.videoMessage
            viewImage.viewOnce = false
            viewImage.image = {url: `${viewImage.url}`}
            viewImage.caption += "aqui a foto pra todos ver"
            sock.sendMessage(from, viewImage)
        }
    } catch(e){
        console.log(e)
        enviar(e)
    }
    break
    
case 'reiniciar': {
    console.log("=== DEBUG REINICIAR ===");
    console.log("Número que ejecuta el comando:", sender);
    console.log("Número(s) configurados como owner:", global.owner || owner || "No definido");
    console.log("¿Es owner?:", isOwner);

    if (!isOwner) return enviar(respuesta.miowner);

    enviar('𝚁𝙴𝙸𝙽𝙸𝙲𝙸𝙰𝙽𝙳𝙾, 𝙰𝙶𝚄𝙰𝚁𝙳𝙴 𝚄M 𝙼𝙾𝙼𝙴𝙽𝚃𝙾 ');
    setTimeout(async () => {
        console.log("Reiniciando el bot...");
        process.exit(0);
    }, 1000);
}
break;


//información 

case 'infobot': case 'ping': {
if (!isGroup) return ('somente em grupos')
let timestamp = speed()
let latensi = speed() - timestamp
uptime = process.uptime()
botinfo = `
╔═【 INFORMAÇÕES DO BOT 】═╗
⏰  *HORA* »  ${time}
📅  *DATA* »  ${data}
🤖  *NOME* »  ${Bot}
🔰  *PREFIXO* »  Multiprefixo
⚡  *VELOCIDADE* »  ${latensi.toFixed(4)} seg
📲  *DISPOSITIVO* »  ${deviceType}
⏳  *ONLINE HÁ* »  ${runtime(uptime)}
💾  *MEMORIA* »  ${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)}MB / ${Math.round(require('os').totalmem / 1024 / 1024)}MB
👤  *USUARIO* »  ${pushname}
╚══❖═══════❖══╝
`
sock.sendMessage(from, { image: { url: './Gremory/fotos/ping.jpg' }, caption: botinfo }, { quoted: info })
}
break 







//AJUSTES DEL GRUPO
case 'leveling': {
  if (!isGroup) return enviar("`somente em grupos`")
  if (!isGroupAdmins) return enviar(respuesta.admin)
  if (args.length < 1) return enviar('Use: /leveling on | /leveling off')

  const pathLvl = './db/json/leveling.json'

  if (args[0] === 'on') {
    if (isLevelingOn) return enviar('`O leveling já está ativado`')
    _leveling.push(from)
    fs.writeFileSync(pathLvl, JSON.stringify(_leveling, null, 2))
    return enviar('`✅ Sistema de leveling ativado`')
  }

  if (args[0] === 'off') {
    const idx = _leveling.indexOf(from)
    if (idx === -1) return enviar('`O leveling já está desativado`')
    _leveling.splice(idx, 1)
    fs.writeFileSync(pathLvl, JSON.stringify(_leveling, null, 2))
    return enviar('`❌ Leveling desativado`')
  }

  return enviar('Use: /leveling on | /leveling off')
}
break
case 'bemvindo':
case 'bienvenida': {
if (!isGroup) return 
if (args.length < 1) return enviar('「 𝟏 𝐏𝐚𝐫𝐚 𝐀𝐭𝐢𝐯𝐚𝐫 e 𝟎 𝐏𝐚𝐫𝐚 𝐃𝐞𝐬𝐚𝐭𝐢𝐯𝐚𝐫 」')
if (!isGroupAdmins) return enviar(respuesta.admin)
if (!isBotGroupAdmins) return enviar('O bot precisa ser administrador')

const fs = require('fs')
const pathMod = require('path')
const path = './settings/Grupo/Json/welkom.json'

let welkom = {}
if (fs.existsSync(path)) {
  welkom = JSON.parse(fs.readFileSync(path))
}

if (Number(args[0]) === 1) {

  if (!welkom[from]) {
    welkom[from] = { ativo: true, message: null }
  } else {
    welkom[from].ativo = true
  }

  fs.writeFileSync(path, JSON.stringify(welkom, null, 2))
  enviar('「 ✅ Sistema de boas-vindas ativado 」')

} else if (Number(args[0]) === 0) {

  if (!welkom[from]) return enviar('「 ❌ Já estava desativado 」')

  welkom[from].ativo = false

  fs.writeFileSync(path, JSON.stringify(welkom, null, 2))
  enviar('「 ❌ Sistema de boas-vindas desativado 」')

} else {
  enviar('「 𝟏 𝐏𝐚𝐫𝐚 𝐀𝐭𝐢𝐯𝐚𝐫 e 𝟎 𝐏𝐚𝐫𝐚 𝐃𝐞𝐬𝐚𝐭𝐢𝐯𝐚𝐫 」')
}
}
break
case 'epic': {
  if (!isPremium) return PremiumCmd()
    if (!isReg) return enviar(respuesta.registro)
if (!isGroup) return
if (!isGroupAdmins) return enviar(respuesta.admin)
if (!isBotGroupAdmins) return enviar('O bot precisa ser administrador')

if (args[0] === '1') {

epic[from] = { active: true, sent: [] }

fs.writeFileSync(epicPath, JSON.stringify(epic, null, 2))

// Já envia os jogos atuais na hora
await sendEpicAuto(sock)

enviar('✅ Sistema Epic Games ativado neste grupo.')

} else if (args[0] === '0') {

delete epic[from]

fs.writeFileSync(epicPath, JSON.stringify(epic, null, 2))

enviar('❌ Sistema Epic Games desativado.')

} else {
enviar('Use:\n/epic 1 → ativar\n/epic 0 → desativar')
}

}
break



case 'epicnow': {
      if (!isReg) return enviar(respuesta.registro)
if (!isPremium) return PremiumCmd()
try {

sock.sendMessage(from, { react: { text: "⏳", key: info.key }})

const { data } = await axios.get(
'https://epic-games-store-free-games.p.rapidapi.com/free',
{
params: { country: 'BR' },
headers: {
'x-rapidapi-key': '6e6739bedbmsh671d99355539a01p1d9748jsn68265b82360a',
'x-rapidapi-host': 'epic-games-store-free-games.p.rapidapi.com'
}
})

if (!data || !data.currentGames || data.currentGames.length === 0)
return enviar('❌ Nenhum jogo grátis no momento.')

let mensagem = `🎮 *JOGOS GRÁTIS NA EPIC!*\n\n`

for (let game of data.currentGames) {

let imagem = game.keyImages?.find(img => img.type === "OfferImageWide")?.url

mensagem += `🕹 *${game.title}*
📝 ${game.description?.slice(0,120)}...
🔗 https://store.epicgames.com/p/${game.urlSlug}

`
}
await sock.sendMessage(from, {
      image: { url: "https://i.pinimg.com/736x/be/1a/cd/be1acdc2d7fa84beb318ceeea51308e3.jpg" },
      caption: mensagem
    }, { quoted: info })

sock.sendMessage(from, { react: { text: "✔️", key: info.key }})

} catch (err) {
console.log(err.response?.data || err.message)
enviar('Erro ao buscar Epic.')
}

}
break



case 'bangp':{
  if (!isGroup) return  
  if(!isOwner) return enviar(respuesta.miowner)
  if(!isBanGp) { // antes estaba al revés
    const JsonGp = './settings/Grupo/Json/grupo.json';
    bngp.push(from)
    fs.writeFileSync(JsonGp, JSON.stringify(bngp));
    enviar('✅ GRUPO BANIDO COM SUCESSO')
  } else {
    enviar('⚠️ este grupo esta banido')
  }
}
break

case 'desbangp':{
  if (!isGroup) return  
  if(!isOwner) return enviar(respuesta.miowner)
  if(isBanGp) { // antes también estaba al revés
    const JsonGp = './settings/Grupo/Json/grupo.json';
    bngp = bngp.filter(g => g !== from)
    fs.writeFileSync(JsonGp, JSON.stringify(bngp));
    enviar('✅ GRUPO DESBANIDO COM SUCESSO')
  } else {
    enviar('⚠️ O GRUPO JA SE ESTAVA DESBANIDO')
  }
}
break



case 'marcar':
case 'revivir': {

    if (!isReg) return enviar(respuesta.registro)
    if (!isGroup) return enviar('SOMENTE EM GRUPO.')
    if (!isGroupAdmins) return enviar(respuesta.admin)

    // Coleta os IDs dos membros
    let members_id = []
    for (let mem of groupMembers) {
        members_id.push(mem.id)
    }

    // Lê o áudio
    const result = fs.readFileSync('./Gremory/media/marcar.ogg')

    // Envia SOMENTE o áudio, marcando todos
    await sock.sendMessage(from, {
        audio: result,
        mimetype: 'audio/mp4',
        ptt: true,
        contextInfo: {
            mentionedJid: members_id
        }
    }, { quoted: info })

}
break



case 'anuncio':{
      if (!isReg) return enviar(respuesta.registro)
if(!isGroup) return enviar('SOMENTE EM GRUPO.')
if(!isGroupAdmins) return enviar(respuesta.admin) 
men = []
num = 0
teks = `
🗣💬 ❝*ATENÇÃO A ESTE ANUNCIO.*❞
 👉 ❝ ${q} ❞ 👈 
\n`
for(let m of groupMembers){
num +=1 
teks += `• [${num.toString()}] @${m.id.split('@')[0]}\n`
men.push(m.id)
}
mentions(teks,men,true)
}
break 


case 'modoadmin': {
      if (!isReg) return enviar(respuesta.registro)
  if (!isGroup) return enviar("⚠️ Este comando só pode usado em grupos.");
  if (!isGroupAdmins) return enviar("🚫 Somente administradores podem alterar este modo.");
  
  const JsonModoAdmin = './settings/Grupo/Json/modo_admin.json';
  let modoAdmin = JSON.parse(fs.readFileSync(JsonModoAdmin));

  const estado = args[0]; // puede ser "1" o "0"

  if (!estado) return enviar("🧩 Use o comando corretamente:\n\n*adminmode 1* → Habilitar modo admin\n*adminmode 0* → Desabilitar modo admin");

  if (estado === "1") {
    if (!modoAdmin.includes(from)) {
      modoAdmin.push(from);
      fs.writeFileSync(JsonModoAdmin, JSON.stringify(modoAdmin, null, 2));
      enviar("✅ *Modo administrador ativado* — Agora apenas administradores podem usar o bot neste grupo");
    } else {
      enviar("⚠️ O modo Admin já estava ativado neste grupo.");
    }
  } 
  
  else if (estado === "0") {
    if (modoAdmin.includes(from)) {
      modoAdmin = modoAdmin.filter(g => g !== from);
      fs.writeFileSync(JsonModoAdmin, JSON.stringify(modoAdmin, null, 2));
      enviar("🟢 *Modo administrador desativado* — Todos os membros podem usar o bot novamente.");
    } else {
      enviar("⚠️ O modo Admin já estava desativado neste grupo.");
    }
  } 
  
  else {
    enviar("❌ Você só pode usar *1* para ativar ou *0* para desativar.");
  }
}
break;



case 'hidetag' :
case 'totag' :
  if(!isReg) return enviar(respuesta.registro)
  if(!isGroupAdmins) return enviar(respuesta.admin)
if(!q) return enviar('Digite um texto de exemplo !notify olá pessoal🔥')
if(!isGroup) return enviartexto ('somente em grupos')
if(!isGroupAdmins) return enviartexto ("O bot precisa ser um administrador")
			var group = await sock.groupMetadata(from)
			var member = group['participants']
			var mem = []
			member.map(async adm => {
			mem.push(adm.id.replace('c.us', 's.whatsapp.net'))
			})
			var optionshidetag = {
			text : q,
			contextInfo: { mentionedJid: mem },
			quoted: m
			}
			sock.sendMessage(from, optionshidetag)
			break


case 'kick' :
case 'ban' :
case 'largate' :{
      if (!isReg) return enviar(respuesta.registro)
if (!isGroup) return  
if(!isGroupAdmins) return enviar(respuesta.admin)
if(!isBotGroupAdmins) return enviar (respuesta.botadmin)
let mentioned = obtenerMencionado(info);

    if (!mentioned) return enviar("⚠️ Você deve mencionar alguém para usar este comando");

if(mentioned === "@205376913932401" || mentioned === owner) return enviar('🤨')
await sock.groupParticipantsUpdate(from, [mentioned] , 'remove')
enviar('Ação realizada com sucesso')
}
break 
     



// ⚙️ Comando para activar/desactivar antilink
case 'antilink':
      if (!isReg) return enviar(respuesta.registro)
  if (!isGroupAdmins) return enviar(respuesta.admin)
  if (!isBotGroupAdmins) return enviar(respuesta.botadmin)
  if (args.length < 1) return enviar(`𝐃𝐈𝐆𝐈𝐓𝐄 𝟏 𝐏𝐀𝐑𝐀 𝐀𝐓𝐈𝐕𝐀𝐑 e 𝟎 𝐏𝐀𝐑𝐀 𝐃𝐄𝐒𝐀𝐓𝐈𝐕𝐀𝐑`)

  if (Number(args[0]) === 1) {
    if (isAntiLink) return enviar('✅ Antilink já está ativado neste grupo')
    antilink.push(from)
    fs.writeFileSync('./db/Json/antilink.json', JSON.stringify(antilink, null, 2))
    enviar('✅ ● ️𝐀𝐍𝐓𝐈𝐋𝐈𝐍𝐊 𝐀𝐂𝐓𝐈𝐕𝐀𝐃𝐎 ● ️')
  } 
  else if (Number(args[0]) === 0) {
    if (!isAntiLink) return enviar('❌ O Antilink já está desabilitado neste grupo')
    const index = antilink.indexOf(from)
    antilink.splice(index, 1)
    fs.writeFileSync('./db/Json/antilink.json', JSON.stringify(antilink, null, 2))
    enviar('❌ ● ️𝐀𝐍𝐓𝐈𝐋𝐈𝐍𝐊 𝐃𝐄𝐒𝐀𝐓𝐈𝐕𝐀𝐃𝐎 ● ️')
  } 
  else {
    enviar(`𝐃𝐈𝐆𝐈𝐓𝐄 𝟏 𝐏𝐀𝐑𝐀 𝐀𝐓𝐈𝐕𝐀𝐑 e 𝟎 𝐏𝐀𝐑𝐀 𝐃𝐄𝐒𝐀𝐓𝐈𝐕𝐀𝐑`)
  }
break;





// STICKERS 
case 'figu':
case 'f':
case 'fig':
  if(!isReg) return enviar(respuesta.registro)
  if(coins < 1) return enviar(respuesta.coins)
var RSM = info.message?.extendedTextMessage?.contextInfo?.quotedMessage
var boij2 = RSM?.imageMessage || info.message?.imageMessage || RSM?.viewOnceMessageV2?.message?.imageMessage || info.message?.viewOnceMessageV2?.message?.imageMessage || info.message?.viewOnceMessage?.message?.imageMessage || RSM?.viewOnceMessage?.message?.imageMessage
var boij = RSM?.videoMessage || info.message?.videoMessage || RSM?.viewOnceMessageV2?.message?.videoMessage || info.message?.viewOnceMessageV2?.message?.videoMessage || info.message?.viewOnceMessage?.message?.videoMessage || RSM?.viewOnceMessage?.message?.videoMessage
if(boij2){
enviar(`criando sua figurinha, aguarde um pouco ❤️`)
var pack = `
⭐ Dono: @loserzinn
⭐ Feita por  ${pushname}`
var author2 = ` 
🤖 𝐁𝐨𝐭:   ⃟Charlotte
💐 Numero: 21979325525`
owgi = await getFileBuffer(boij2, 'image')
let encmediaa = await sendImageAsSticker2(sock, from, owgi, info, { packname:pack, author:author2})
await DLT_FL(encmediaa)
await addXp(sender,1)
await delkoin(sender,1)
} else if(boij && boij.seconds < 11){
enviar(`criando sua figurinha ${pushname}`)
var pack = `
⭐ Dono: @loserzinn
⭐ Feita por  ${pushname}`
var author2 = ` 
🤖 𝐁𝐨𝐭:   ⃟Charlotte
💐 Numero: 21979325525`
owgi = await getFileBuffer(boij, 'video')
let encmedia = await sendVideoAsSticker2(sock, from, owgi, info, { packname:pack, author:author2})
await DLT_FL(encmedia)
await addXp(sender,1)
await delkoin(sender,1)
} else {
return enviar(`Marque una imagen ou um vídeo máximo de 10 segundos ⏲️`)
}
break
case 'renomear':
case 'rename':
case 'take': {
if(!isReg) return enviar(respuesta.registro)
if (!info.message?.extendedTextMessage?.contextInfo?.quotedMessage?.stickerMessage)
  return enviar('Marque uma figurinha.')

if (!q) 
  return enviar('Use assim:\n/rename pack|autor')

let pack = q.split('|')[0]
let author = q.split('|')[1]

if (!pack || !author)
  return enviar('Exemplo:\n/rename MeuPack|Charlotte')

try {
enviar('`Renomeando....`')
let quotedSticker = info.message.extendedTextMessage.contextInfo.quotedMessage.stickerMessage

let media = await getFileBuffer(quotedSticker, 'sticker')

await sendImageAsSticker2(sock, from, media, info, {
  packname: pack,
  author: author
})

} catch (err) {
console.log(err)
enviar('Erro ao renomear figurinha.')
}

}
break


///////////////////HERRAMIENTAS///////////

case 'amp3':
case 'tomp3':
  if(!isReg) return enviar(respuesta.registro)
if(!isQuotedVideo) return enviar (`[❗] ${sender.split('@')[0]}, Marque um video `)
enviar('`Criando....`')
tomp = await getFileBuffer(info.message.extendedTextMessage.contextInfo.quotedMessage.videoMessage , 'video')
	sock.sendMessage(from,{audio :  tomp, mimetype: 'audio/mpeg'},{ quoted: info })		
		await addXp(sender,6)
		await delkoin(sender,3)
				break 
				
		
  case 'toimg':
  if(!isReg) return enviar(respuesta.registro)
if(!isQuotedSticker) return enviar('[❗]• MARQUE UMA FIGURINHA•')
try {
enviar('`Criando....`')
buff = await getFileBuffer(info.message.extendedTextMessage.contextInfo.quotedMessage.stickerMessage, 'sticker')
sock.sendMessage(from, {image: buff , caption : ` [❗] *${pushname}*, Aqui esta o seu pedido`},{quoted : info }).catch(e => {
console.log(e);
enviar('somente figurinha não animada❌')
})
await addXp(sender,3)
await delkoin(sender,2)
} catch {
enviar('ocorreu um erro ')
}
break


case 'calcular':
  case 'cal' :
          if (!isReg) return enviar(respuesta.registro)
          if(args.length == 0) return enviar( ` ┣「 OPERAÇÕES 」┫\n╭──────────────────\n│➫┇+ 𝐒oma\n│➫┇- Subtração\n│➫┇/ 𝐃ivisão\n│➫┇* Multiplicação\n│➫ Exemplo : 𝐂𝐚𝐥 𝟒+𝟒\n╰──────────────────`)
            const resultzx = eval(q)
            await sleep(1000)
            enviar(`\n╭──────────────────\n││「 𝗥𝗘𝗦𝗨𝗟𝗧𝗔𝗗𝗢𝗦 」│\n│➫┇${q} = *${resultzx}*\n╰──────────────────`)
            break
            
//Nesecita clave API ////
case 'nik': case 'nic':
case 'generarnick': case 'nick':

try {
if(!q.trim()) return enviar(`Escreva o que devo por em letras diferentes, Exemplo: !nick loserzinn`);
ABC = await fetchJson(`https://yuxinze-apis.onrender.com/geradores/fazernick?nome=${encodeURI(q)}`)
AB = `*🗒️Lista de nicks:*\n\n`;
for ( i of ABC) {
AB += `${i.result}\n\n`;
}
enviar(AB);
} catch (e) {
return enviar("Error..");
}
break;

//Economía niveles y experiencia 
case 'saldo':
case 'banco':
  if(!isReg) return enviar(respuesta.registro)
var saldo = MoneyOfSender(sender)
  pinga = `
╭━━━━━━━━━━━━━━━━━━✕
┃ ╭━⊱「 *EXTRATO BANCÁRIO* 」
┃ ┃
┃ ┃ ⪧ 🌐 *Instituição: Gremory Bank*
┃ ┃ ⪧ 👤️ *Nome: ${pushname}*
┃ ┃ ⪧ 💰 *Dinheiro: ${saldo} 𝐑𝐮𝐩𝐢𝐚𝐬
┃ ┃ ⪧ 🕑 *Hora: ${time}*
┃ ┃ ⪧ 📆 *Data: ${data}*
┃ ┃ 
┃ ╰━━━━━━━━⊷
╰━━━━━━━━━━━━━━━━━━✕
`
enviar(pinga)
break


case 'perfil':
case 'perfilnivel':
case 'nivel':
case 'minivel': {
  if (!isGroup) return enviar("`somente em grupos`")
  if (!isReg) return enviar(respuesta.registro)

  const target =
    (info.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]) ||
    sender

  const user = getOrCreateLevelUser(target)
  const need = xpNeeded(user.level)
  const bar = progressBar(user.xp, need, 14)
  const patente = getPatente(user.level)

  // rank dentro do grupo (opcional e profissional)
  let posTxt = 'N/A'
  try {
    const meta = await sock.groupMetadata(from)
    const ids = meta.participants.map(p => p.id)
    const pool = _level
      .filter(u => ids.includes(u.id))
      .sort((a, b) => (b.level - a.level) || (b.xp - a.xp))
    const idx = pool.findIndex(u => u.id === target)
    if (idx !== -1) posTxt = `${idx + 1}/${pool.length}`
  } catch {}

  const txt =
`╔══✦❖✦══【 *PERFIL • LEVEL* 】══✦❖✦══╗
👤 *Usuário:* @${target.split('@')[0]}
🎖️ *Patente:* ${patente}
📈 *Level:* ${user.level}
📚 *XP:* ${user.xp} / ${need}
🧾 *Mensagens:* ${user.msg || 0}
🏁 *Rank do grupo:* ${posTxt}
【 *PROGRESSO* 】
${bar}`

  await sock.sendMessage(from, { text: txt, mentions: [target] }, { quoted: info })
}
break

//comando tragamonedas 
case 'slots':
if (!isReg) return enviar("deve se resgistrar antes pra jogar, use /reg.");
const apuestas = 1; // Coste por jugar
if (coins < apuestas) return enviar("você não tem rubias suficientes.");

const ahora = Date.now();
const tiempoGuardado = timeClaimTraga(sender) || 0;
const tiempoRestante = tiempoGuardado - ahora;

if (tiempoRestante > 0) {
    return await enviar(`[❗] 𝙴𝚂𝙿𝙴𝚁𝙴 ${runtime(tiempoRestante / 1000)} para poder jogar novamente.`);
} else {
    const espera = 8 * 60 * 60 * 1000; // 8 horas
    await addClaimTraga(sender, espera);
}


// Restar una moneda por jugar
await delkoin(sender, apuestas);

// Lista de símbolos para la tragamonedas
const simbolos = ['🥕', '🐰', '🐸', '🦊', '🐱', '🍋', '🔔', '🍒', '🍉', '🍌'];

// Generar filas aleatorias
const obtenerFila = () => [
    simbolos[Math.floor(Math.random() * simbolos.length)],
    simbolos[Math.floor(Math.random() * simbolos.length)],
    simbolos[Math.floor(Math.random() * simbolos.length)]
];

// Generar las tres filas
const filaArriba = obtenerFila();
const filaAbajo = obtenerFila();

let filaCentro;
const probabilidad = Math.random(); // Número entre 0 y 1

// 60% de probabilidad de que los tres símbolos del centro sean iguales
if (probabilidad < 0.6) {
    const simboloGanador = simbolos[Math.floor(Math.random() * simbolos.length)];
    filaCentro = [simboloGanador, simboloGanador, simboloGanador]; // Hacer que las 3 sean iguales
} else {
    filaCentro = obtenerFila(); // Si no, generar aleatoriamente
}

// Verificar si el usuario ganó
const esGanador = filaCentro[0] === filaCentro[1] && filaCentro[1] === filaCentro[2];

let resultadoMensaje = "😢 Você perdeu...tente denovo dentro de 8 horas.";
let premioTexto = "";

// Si gana, recibe aleatoriamente Coins o EXP entre 5 y 10
if (esGanador) {
    const premioCantidad = Math.floor(Math.random() * 6) + 5; // Número aleatorio entre 5 y 10
    const tipoPremio = Math.random() < 0.5 ? 'coins' : 'exp'; // 50% de probabilidad para cada tipo

    if (tipoPremio === 'coins') {
        await addkoin(sender, premioCantidad);
        premioTexto = `🎉 Recebeu ${premioCantidad} Coins 🪙.`;
    } else {
        await addXp(sender, premioCantidad);
        premioTexto = `📚 Recebeu ${premioCantidad} de EXP.`;
    }

    resultadoMensaje = "🎉 ¡VOCÊ GANHOU! 🎉";
}

// Construcción del mensaje de respuesta
const mensajeCasino = `
         *༻  *CASSINO* ༺*
            ┏━━━━┛🎰┗━━━━┓
             ||   【${filaArriba[0]}】【${filaArriba[1]}】【${filaArriba[2]}】   ||
           ◢◞───────────◟◣
        █ ||   【${filaCentro[0]}】【${filaCentro[1]}】【${filaCentro[2]}】   || █
           ◥◝───────────◜◤
             ||   【${filaAbajo[0]}】【${filaAbajo[1]}】【${filaAbajo[2]}】   ||
            ┗━━━━┓🎰┏━━━━┛
   🪙◆━━━━━━━▣✦▣━━━━━━━━◆🪙
Você gastou ${apuestas} Coin 🪙.
${resultadoMensaje}
${premioTexto}
`;

// Enviar el mensaje después de 3 segundos
setTimeout(() => {
    enviar(mensajeCasino);
}, 3000);

break;



case"dayli": case "daily":
if(!isGroup) return
if(!isReg) return 
const dayli = checkDayli(sender)
if(dayli) {
const ahora = Date.now()
const time = timeDayli(sender)
const result = ahora - time
const resultado = (0 - result) / 1000;
return sock.sendMessage(from,{text : `Espere ${runtime(resultado)} para su nueva recompensa`},{quoted : info})
} else {
const time = 24* 60* 60* 1000
await addDayli(sender,time)
const montoExperiencia = 5
const monto = 1
enviar(`
⏳🪙 𝐑𝐄𝐂𝐎𝐌𝐏𝐄𝐍𝐒𝐀 𝐃𝐈𝐀𝐑𝐈𝐀 🪙⏳

ganhou ${monto} 𝑪𝒐𝒊𝒏𝒔 e ${montoExperiencia} 𝒅𝒆 𝑬𝒙𝒑𝒆𝒓𝒊𝒆𝒏𝒄𝒊𝒂.
`)
await addkoin(sender,monto)
await addXp(sender,montoExperiencia)
}
break

 

case 'reg': case 'registrarme': case 'registrame': case 'rg':
    if (isReg) return enviar(respuesta.yaregistro)
    const nombre = pushname
    await AddReg(sender, nombre)
    sock.sendMessage(from, {
        image: { url: 'https://i.pinimg.com/1200x/8a/f5/9f/8af59f7274241092209e534cb05bb7a0.jpg' },
        caption: `★━━━━★━━━━★★━━━━★
         *༻  𝐑𝐄𝐆𝐈𝐒𝐓𝐑𝐎  ༺*
🎉𝑅𝑒𝑔𝑖𝑠𝑡𝑟𝑜 feito *${nombre}* 🥳
🪙receba *₹50 Rupias* 🪙 como presente.
◆━━━━━━━▣✦▣━━━━━━━━◆`
    }, { quoted: info })
    break


case 'levelup': {
const XpR = xpOfsender(sender)
const Rxxp = Rxp(sender)
if(XpR >= Rxxp + 1000) {
await addLevel(sender , 1)
sleep(100)
await addkoin(sender,10)
sleep(100)
await addXp(sender,100)
sleep(100)
await addRxp(sender,1000)
const Mup = ` 
        ★━━━ 𝐒𝐔𝐁𝐈𝐒𝐓𝐄 𝐃𝐄 𝐍𝐈𝐕𝐄𝐋 ━━━★
✪ @${sender.split('@')[0]}
🎉 🎉 Parabéns! Você subiu de nivel! 💪
`
sock.sendMessage(from,{text : Mup , mentions : [sender]},{quoted : info})
} else {
enviar(`
❌ Experiência insuficiente. ${pushname}
`)
}
}
break




case 'minerar' : {
if(!isReg) return enviar(respuesta.registro)
if(!isGroup) return enviar(respuesta.grupos)
const isMin = checkMinar(sender)
if(isMin) {
const ahora = Date.now()
const time = timeMinar(sender)
const result = ahora - time
const resultado = (0 - result) / 1000;
return enviar(`trabalhando... ${runtime(resultado)} `)
} else {
const time = 24* 60* 60* 1000
await addMinar(sender,time)
const numbeR = [5, 6, 7, 8, 9, 10];
const randomIndex = Math.floor(Math.random() * numbeR.length);
const monto = numbeR[randomIndex];
enviar(`
            ★━━━ MINEIRANDO... ━━━★
💰 Você descobriu ouro puro e ganhou *₹${monto} rúpias*
💬 ❝ 🌟 agredecemos pela preferencia ⛏ O Mínimo garantido é *₹5 rúpias* 🪙.❞

⏳ volte em 24 horas.
`)
await addkoin(sender,monto)
}
}
break 


    case "apostar": {
if (!q) return enviar(`Insira um valor de aposta, por exemplo, roleta 4`);
if (!isReg) return enviar(respuesta.registro)
const montto = q
const monto = (montto * 1) / 1
if (isNaN(monto)) return enviar(`Por favor, especifique um valor válido em moedas.`);
if (monto > MoneyOfSender(sender)) return enviar(`Você não tem dinheiro suficiente.`);
if (monto < 5) return enviar('a aposta deve ser maior que 5 Rupias');
const isMinxxx = checkRuleta(sender)
if(isMinxxx) {
const ahora = Date.now()
const time = timeRuleta(sender)
const result = ahora - time
const resultado = (0 - result) / 1000;
return enviar(`Espere... ${runtime(resultado)} `)
} else {
const time = 24* 60* 60* 1000
await addRuleta(sender,time)
const ppt = ["morre", "vive"]; // Posibilidades
const pptb = ppt[Math.floor(Math.random() * ppt.length)];  // Elección aleatoria del sistema
let vit;

// Modo Duelo Letal
if (pptb === "muere") {
    vit = `💭「O ladrão sem medo aponta a arma pra cabeça do  ${pushname} 😨🔫」
💭「e atira...💥 𝘽𝙊𝙊𝙈!」
💭「${pushname} morreu e perdeu ${monto} Rupias 🪙」`;
    await delkoin(sender, monto);
    // El jugador pierde
} else if (pptb === "vive") {
    vit = `💭"Loserzinn o fodão, mira na cabeça de ${pushname} 😨🔫"
💭"aperta o "Gatilho... 💥 BOOM!"
💭 "não tinha munição, ${pushname} sobrevive e ganha ${monto} rúpias 🪙"`;
    await addkoin(sender, monto);
    // El jugador gana
}

const datatt = `
╭━━━╾⭑✦  ✦⭑╼━━━╮
         ⌬ Roleta russa ⌬
${vit}
⌛ volte em 24 horas...
╰━━━╾⭑✦ ⬤ ✦⭑╼━━━╯
`;


enviar(datatt);
}
}
        break




case "pescar": {
if (q) return enviar(`não coloque nenhuma palavra apenas /pescar`);
if (!isReg) return enviar(respuesta.registro)
const isMinxxx = checkPescar(sender)
if(isMinxxx) {
const ahora = Date.now()
const time = timePescar(sender)
const result = ahora - time
const resultado = (0 - result) / 1000;
return enviar(`Espere... ${runtime(resultado)} `)
} else {
const time = 8 * 60 * 60 * 1000;
await addPescar(sender,time)
const ppt = ["delfin", "pulpo","pez","pez2","pez3","zapato"]; // Posibilidades
const pptb = ppt[Math.floor(Math.random() * ppt.length)];  // Elección aleatoria del sistema
let vit;

// Cazador Marino
if (pptb === "delfin") {
    vit = `💭「você pegou um 🦈 e vendeu para a Charlotte e ganhou 20 𝙙𝙚 𝙀𝙓𝙋 📚」`;
    await addXp(sender, 20);
    // El jugador gana
} else if (pptb === "pulpo") {
    vit = `💭「você pegou um 🐙  e vendeu para a Charlotte e ganhou 8 𝙍𝙪𝙥𝙞𝙖𝙨 💎」`;
    await addkoin(sender, 8);
} else if (pptb === "pez") {
    vit = `💭「você pegou um 🐠 e vendeu para a Charlotte e ganhou 4 𝙍𝙪𝙥𝙞𝙖𝙨 💎 e 5 𝙙𝙚 𝙀𝙓𝙋 📚」`;
    await addkoin(sender, 4);
    await addXp(sender, 5);
} else if (pptb === "pez2") {
    vit = `💭「você pegou um  🐟 e vendeu pra charlotte e ganhou 3 𝙍𝙪𝙥𝙞𝙖𝙨 💎 e 3 𝙙𝙚 𝙀𝙓𝙋 📚」`;
    await addkoin(sender, 3);
    await addXp(sender, 3);
} else if (pptb === "pez3") {
    vit = `💭「você pegou um  🐡 e vendeu pra charlotte e ganhou 1 𝙍𝙪𝙥𝙞𝙖 💎 e 2 𝙙𝙚 𝙀𝙓𝙋 📚」`;
    await addkoin(sender, 1);
    await addXp(sender, 2);
} else if (pptb === "zapato") {
    vit = `💭「você pegou um  🥾 e ao tentar vendê-lo pra charlotte ela riu de vc 🤣」`;
}

const datatt = `
╔════ ⭑✦.   ✦⭑ ════╗
         ❖ 𝙋𝙀𝙎𝘾𝘼 NO 𝙈𝘼𝙍 ❖
${vit}
⌛ 𝙑olte em 8 𝙝𝙤𝙧𝙖𝙨...
╚════ ⭑✦ ❖ ✦⭑ ════╝
`;


enviar(datatt);
}
}
        break
case 'pix':
case 'tradecoin':
case 'tradecoins':
case 'enviarcoins':
case 'enviar': {
  if(!isReg) return enviar(respuesta.registro)
  if (!isGroup) return enviar("⚠️ Este comando so funciona em grupos.");

  (async () => {
    try {
      const mencionado = obtenerMencionado(info); // destinatario
      const emisor = sender; // quien envía las monedas
      const monto = Number(args[1]);

      if (!mencionado) return enviar("⚠️ Você deve mencionar alguém para enviar rubias.\nEx: .pix @user 100");
      if (mencionado === emisor) return enviar("⚠️ Você não pode enviar moedas para si mesmo.");
      if (isNaN(monto) || monto <= 0) return enviar("⚠️ Insira uma quantidade válida de moedas.\nEx: .pix @user 100");

      const saldoEmisor = await MoneyOfM(emisor);
      if (saldoEmisor < monto) return enviar("❌ Você não tem moedas suficientes para fazer esta transferência.");

      // Realizar transferencia
      await delkoin(emisor, monto);
      await addkoin(mencionado, monto);
      await sleep(100);

      const nuevoSaldo = await MoneyOfM(emisor);
      enviar(`✅ Transferência concluída.\nVocê enviou *₹${monto} Rupias.*`, {
        mentions: [emisor, mencionado]
      });
    } catch (e) {
      enviar('❌ Error: ' + e.message);
    }
  })();
}
break;

case 'rep' : case 'mirep' : case 'mireputacion':
if(!isReg) return enviar(respuesta.registro)
const myrep = repUser(sender)
const mitulamide30milimetros = `
╭━━━╾⭑✦REPUTACIÓN✦⭑╼━━━╮
A reputação de ${pushname} é de ${myrep}.
`
if (myrep < 20) {
    await sock.sendMessage(from, {
        image: { url: "https://i.postimg.cc/NfJfvsBW/Untitled-05-12-2024-09-16-50-1.png" },
        caption: mitulamide30milimetros
    }, { quoted: info });
} else if (myrep >= 21 && myrep <= 40) {
    await sock.sendMessage(from, {
        image: { url: "https://i.postimg.cc/PxjdQNQ8/Untitled-05-12-2024-09-16-50-2.png" },
        caption: mitulamide30milimetros
    }, { quoted: info });
} else if (myrep >= 41 && myrep <= 60) {
    await sock.sendMessage(from, {
        image: { url: "https://i.postimg.cc/HL5pMbXg/Untitled-05-12-2024-09-16-50-3.png" },
        caption: mitulamide30milimetros
    }, { quoted: info });
} else if (myrep >= 61 && myrep <= 80) {
    await sock.sendMessage(from, {
        image: { url: "https://i.postimg.cc/brWX3NWB/IMG-20241223-WA0014.jpg" },
        caption: mitulamide30milimetros
    }, { quoted: info });
} else {
    await sock.sendMessage(from, {
        image: { url: "https://i.postimg.cc/Cx9hdcZ7/Untitled-05-12-2024-09-16-50-5.png" },
        caption: mitulamide30milimetros
    }, { quoted: info });
}

break 

case 'rank' : case 'rankrep' : 
 if(!isReg) return enviar(respuesta.registro)
if(!isGroup) return 
if(!isGroupAdmins) return enviar(respuesta.admin)
let teks2 = `
▭▬ ۞ ▬▛ ༼⁠ᘛ Charlotte Grremory ᘚ༽ ▜▬ ۞ ▬▭
*༻❦ 𝐑𝐀𝐍𝐊𝐈𝐍𝐆 𝐃𝐄 *REPUTAÇÃO* ❦༺\n`;
registro.sort((a, b) => b.rep - a.rep) // Ordena de mayor a menor
       .slice(0, 10) // Toma solo los 10 primeros
       .forEach((usuario, indice) => {
           teks2 += `• 🚩Numero ${indice + 1}: *${usuario.nombre}* | *${usuario.rep}* de Reputação\n`;
       });
enviar(teks2)
break 

case 'rankcoins': {
   if(!isReg) return enviar(respuesta.registro)
  if (!isGroup) return;
  if(!isGroupAdmins) return enviar(respuesta.admin)
  const pathi = './settings/Grupo/Json/registros.json';

  // Leer los datos actualizados en el momento
  const registro = JSON.parse(fs.readFileSync(pathi, 'utf8'));

  let rankingMensaje = `*🏆 RANKING DE MILIONARIOS*\n\nTOP.  USUARIO.   RUPIAS\n\n`;

  // Convertir a array si registro es un objeto
  const rankingArray = Array.isArray(registro)
    ? registro
    : Object.entries(registro).map(([jid, data]) => ({
        nombre: data.nombre || jid.split('@')[0],
        dinero: data.dinero || 0,
      }));

  rankingArray
    .sort((a, b) => b.dinero - a.dinero)
    .slice(0, 10)
    .forEach((usuario, index) => {
      rankingMensaje += `• ${index + 1}. *${usuario.nombre}* ➫ _${usuario.dinero}_ Rupias\n`;
    });

  enviar(rankingMensaje);
}
break;




case 'ranknivel':
case 'topnivel':
case 'ranklevel':
case 'toplevel': {
  if (!isGroup) return enviar("`somente em grupos`")
  if (!isReg) return enviar(respuesta.registro)

  const meta = await sock.groupMetadata(from)
  const ids = meta.participants.map(p => p.id)

  const list = _level
    .filter(u => ids.includes(u.id))
    .map(u => ({
      id: u.id,
      level: Number(u.level) || 1,
      xp: Number(u.xp) || 0,
      msg: Number(u.msg) || 0
    }))
    .sort((a, b) => (b.level - a.level) || (b.xp - a.xp))
    .slice(0, 10)

  if (list.length === 0) return enviar("Ainda não há dados de leveling nesse grupo.")

  const medals = ['🥇', '🥈', '🥉']
  const lines = list.map((u, i) => {
    const medal = medals[i] || `#${i + 1}`
    const pat = getPatente(u.level)
    return `${medal} @${u.id.split('@')[0]}  •  Lv ${u.level}  •  XP ${u.xp}  •  ${pat}`
  }).join('\n')

  const txt =
`🏆 *RANK NÍVEL • TOP 10*
Grupo: *${meta.subject}*

${lines}`

  await sock.sendMessage(from, {
    text: txt,
    mentions: list.map(u => u.id)
  }, { quoted: info })
}
break
case 'spotify':
case 'sp': {
if (!isReg) return enviar(respuesta.registro)
if (!q) return enviar("Utilize: /spotify nome da música")

sock.sendMessage(from, { react: { text: "⏳", key: info.key }})

try {

const axios = require('axios')

// ==================
// 1️⃣ PESQUISA PELO NOME
// ==================
let nome = encodeURIComponent(q)

const search = await axios.get(
`https://ninx.fun/api/pesquisa/spotify?nome=${nome}&apikey=fuJe`
)

let resultados = search.data.result || search.data

if (!resultados || resultados.length === 0) {
  sock.sendMessage(from, { react: { text: "❌", key: info.key }})
  return enviar("❌ Música não encontrada.")
}

// 🔥 pega somente a primeira música
let primeira = resultados[0]

let linkSpotify = primeira.url
let tituloPesquisa = primeira.title
let artistaPesquisa = primeira.artist


// ==================
// 2️⃣ DOWNLOAD PELA RAPIDAPI
// ==================
const { data } = await axios.get(
'https://spotify-downloader9.p.rapidapi.com/downloadSong',
{
  params: { songId: linkSpotify },
  headers: {
    'x-rapidapi-key': '6e6739bedbmsh671d99355539a01p1d9748jsn68265b82360a',
    'x-rapidapi-host': 'spotify-downloader9.p.rapidapi.com'
  }
})

if (!data || !data.success) {
  sock.sendMessage(from, { react: { text: "❌", key: info.key }})
  return enviar("❌ Não foi possível baixar essa música.")
}

let musica = data.data.title
let artista = data.data.artist
let album = data.data.album
let capa = data.data.cover
let audioUrl = data.data.downloadLink
let dataLancamento = data.data.releaseDate


// ==================
// 3️⃣ ENVIA CAPA
// ==================
await sock.sendMessage(from, {
  image: { url: capa },
  caption: `🎵 *${musica}*
👤 *Artista:* ${artista}
💿 *Álbum:* ${album}
📅 *Lançamento:* ${dataLancamento}`
}, { quoted: info })


// ==================
// 4️⃣ ENVIA ÁUDIO
// ==================
await sock.sendMessage(from, {
  audio: { url: audioUrl },
  mimetype: "audio/mpeg",
  fileName: `${musica}.mp3`
}, { quoted: info })

sock.sendMessage(from, { react: { text: "✔️", key: info.key }})

} catch (err) {
console.log(err.response?.data || err.message)
sock.sendMessage(from, { react: { text: "❌", key: info.key }})
enviar("❌ Erro ao baixar música.")
}

}
break 

case 'ytaudio':
case 'yta': {
  if (!q) return enviar('Use: /ytaudio link do youtube')

  const axios = require('axios')

  // 🔥 extrair ID do vídeo
  const videoId = q.includes('v=')
    ? q.split('v=')[1].split('&')[0]
    : q.split('/').pop()

  try {
    const options = {
      method: 'GET',
      url: `https://youtube-video-fast-downloader-24-7.p.rapidapi.com/get_available_quality/${videoId}`,
      headers: {
        'x-rapidapi-key': '6e6739bedbmsh671d99355539a01p1d9748jsn68265b82360a',
        'x-rapidapi-host': 'youtube-video-fast-downloader-24-7.p.rapidapi.com'
      }
    }

    const response = await axios.request(options)

    const data = response.data

    if (!data || !data.file) {
      return enviar('❌ Não consegui pegar o áudio')
    }

    // ⚠️ API demora pra liberar o arquivo
    if (data.comment) {
      await enviar('⏳ Preparando áudio... aguarde alguns segundos')
    }

    const audioUrl = data.file

    // 🔥 envia o áudio
    await sock.sendMessage(from, {
      audio: { url: audioUrl },
      mimetype: 'audio/mp4',
      ptt: false
    }, { quoted: info })

  } catch (err) {
    console.log(err)
    enviar('❌ Erro ao baixar áudio')
  }
}
break
case 'playvid':
case 'pv': {
  if (!q) return enviar("❌ Digite o nome do vídeo.")

  const results = await rapidSearch(q)
  if (!results.length) return enviar("❌ Nenhum resultado.")

  const video = results[0]
  const videoUrl = await rapidGetVideo(video.id)

  await sock.sendMessage(from, {
    video: { url: videoUrl },
    mimetype: "video/mp4"
  }, { quoted: info })
}
break


//nesecitas api    
 
case "google":
case "pesquisar":
case "g":
   if(!isReg) return enviar(respuesta.registro)
  if (!q) return enviar("❌ Digite o que você quer pesquisar.\nEx: !google OpenAI");

  await enviar("🔎 Pesquisando no Google...");

  const resultados = await googleSearch(q);

  if (!resultados) {
    return enviar("❌ Nenhum resultado encontrado.");
  }

  let textoo = `🔎 *Resultados para:* ${q}\n\n`;

  resultados.forEach((r, i) => {
    textoo += `*${i + 1}. ${r.title}*\n`;
    textoo += `${r.description || "Sem descrição"}\n`;
    textoo += `🔗 ${r.link}\n\n`;
  });

  await enviar(textoo);
break;
case 'tiktok':
case "tt":
   if(!isReg) return enviar(respuesta.registro)
    if (!q) return enviar("❌ Envie o link do TikTok");

    enviar("⏳ *Baixando o seu video...*");

    try {
        const tt = await baixarTikTokRapid(q);

        await sock.sendMessage(from, {
            video: { url: tt.video },
            caption: `🎵 ${tt.titulo}\n👤 ${tt.autor}\n> @loserzinn`
        }, { quoted: info });

    } catch (err) {
        console.error(err);
        enviar("❌ Não foi possível baixar esse TikTok");
    }
break;
    case 'insta_video':
case 'insta': 
case 'instagram':
   if(!isReg) return enviar(respuesta.registro)
if (!q) return enviar('coloque o link do vídeo que você quer baixar do Instagram 😉')
sock.sendMessage(from, { react: { text: `⏳`, key: info.key }})
try{
insta = await fetchJson(`https://ninx.fun/api/download/instagram?url=${q}&apikey=fuJe`);
await sock.sendMessage(from, {video: {url: insta.url[0]}, caption: `> @loserzinn\n`}, {quoted: info})
await delay(5000)
sock.sendMessage(from, { react: { text: `✔️`, key: info.key }})
} catch (e) {
console.log(e)
return enviar('ocorreu um erro ao baixar o vídeo do Instagram.')
}
break
case 'pinterest':
case 'pin':
case 'pinter':
   if(!isReg) return enviar(respuesta.registro)
if (!q) return enviar('Coloque o link do post do Pinterest que você quer baixar.')

sock.sendMessage(from, { react: { text: '⏳', key: info.key }})

try {
  const pin = await fetchJson(`https://ninx.fun/api/download/pinterest?url=${q}&apikey=fuJe`)

  const media = pin?.dados?.medias?.[0]
  if (!media?.url) return enviar('Não consegui encontrar mídia nesse link.')

  if (media.extension === 'mp4') {
    await sock.sendMessage(from, {
      video: { url: media.url },
      caption: `> @loserzinn`
    }, { quoted: info })
  } else {
    await sock.sendMessage(from, {
      image: { url: media.url },
      caption: `> @loserzinn`
    }, { quoted: info })
  }

  sock.sendMessage(from, { react: { text: '✔️', key: info.key }})

} catch (e) {
  console.log(e)
  return enviar('Ocorreu um erro ao baixar o conteúdo do Pinterest.')
}
break




//nesecitas api
case 'tiktokaudio':
   if(!isReg) return enviar(respuesta.registro)
try {
if(!q.includes("tiktok")) return enviar(`!tiktokaudio link `);
enviar("Realizando ação");
sock.sendMessage(from, {audio: {url:`https://api.bronxyshost.com.br/api-bronxys/tiktok?url=${q}&apikey=${API_KEY_NAUFRA}`}, mimetype: "audio/mpeg"}, {quoted: info}).catch(e => {
console.log(e)
return enviar("Error..")
})
} catch (e) {
console.log(e)
return enviar("Error...");
}
break;
case 'ttstalk':
   if(!isReg) return enviar(respuesta.registro)
  if (!q) return enviar("utilize desta forma: /ttstalk loserzinn")
  stalk = await fetchJson(`https://ninx.fun/api/dados/tiktok?usuario=${q}&apikey=fuJe`)
 await sock.sendMessage(from, {
        image: { url: stalk.profilePicture },
        caption: ` 
  bio: ${stalk.bio}
  seguindo: ${stalk.following} 
  seguidores: ${stalk.followers}
  likes: ${stalk.likes}`
    });
break
case 'clima':
   if(!isReg) return enviar(respuesta.registro)
  if (!q) return enviar("utilize desta forma: /clima + sua cidade")
    sock.sendMessage(from, { react: { text: `⏳`, key: info.key }})
  clima = await fetchJson(`https://ninx.fun/api/ferramentas/clima?estado=${q}&apikey=fuJe`)
 await sock.sendMessage(from, {
        image: { url: "https://i.pinimg.com/1200x/84/75/82/847582d45c02318c79ca7186d29ad57d.jpg" },
        caption: ` 
*localização:* ${clima.localizacao}
*temperatura:* ${clima.temperatura} 
*sensacao_termica:* ${clima.sensacao_termica}
*umidade:* ${clima.umidade}
*vento:* ${clima.vento}
*sensacao termica:* ${clima.precipitacao}`
    });
    sock.sendMessage(from, { react: { text: `✔️`, key: info.key }})
break


case 'wiki': {
if (!isReg) return enviar(respuesta.registro)
if (!q) return enviar("Utilize desta forma: /wiki + nome")

sock.sendMessage(from, { react: { text: `⏳`, key: info.key }})

try {

let wiki = await fetchJson(`https://ninx.fun/api/pesquisa/wiki?nome=${encodeURIComponent(q)}&apikey=gremory`)

if (!wiki || !wiki.status) {
  sock.sendMessage(from, { react: { text: `❌`, key: info.key }})
  return enviar("❌ Não encontrado na Wikipédia.")
}

let titulo = wiki.titulo || "Sem título"
let resumo = wiki.resumo || "Sem resumo disponível."
let fonte = wiki.fonte || "Wikipedia"
let link = wiki.link || "Não disponível"
let imagem = wiki.imagem || null

// 🔹 Limitar resumo (WhatsApp tem limite)
if (resumo.length > 1500) {
  resumo = resumo.slice(0, 1500) + "..."
}

let mensagem = `📚 *${titulo}*

${resumo}

🔎 *Fonte:* ${fonte}
🌐 *Link:* ${link}`


// 🔥 Se tiver imagem, tenta enviar como buffer
if (imagem) {
  try {

    const imgBuffer = await axios.get(imagem, {
      responseType: 'arraybuffer',
      headers: {
        'User-Agent': 'Mozilla/5.0'
      },
      timeout: 10000
    })

    await sock.sendMessage(from, {
      image: Buffer.from(imgBuffer.data),
      caption: mensagem
    }, { quoted: info })

  } catch (imgError) {

    console.log("Erro ao baixar imagem:", imgError.message)

    // Se imagem falhar, envia só texto
    await sock.sendMessage(from, {
      text: mensagem
    }, { quoted: info })

  }

} else {

  await sock.sendMessage(from, {
    text: mensagem
  }, { quoted: info })

}

sock.sendMessage(from, { react: { text: `✔️`, key: info.key }})

} catch (err) {

console.log("Erro geral wiki:", err.message)

sock.sendMessage(from, { react: { text: `❌`, key: info.key }})
enviar("❌ Erro ao buscar informação. A API pode estar fora do ar.")

}

}
break
//Parejas
case 'alea': case 'casar' : case 'parejas':{
  if(!isReg) return enviar(respuesta.registro)
const men1 = groupMembers[Math.floor(Math.random() * groupMetadata.participants.length)]
const men3 = groupMembers[Math.floor(Math.random() * groupMetadata.participants.length)]
const men2 = men1.id
const men4 = men3.id
const rmen = `Eu acho que @${men4.split('@')[0]} E @${men2.split('@')[0]} DEVERIAM CASAR`
sock.sendMessage(from,{text : rmen , mentions :[men4,men2]},{quoted : info})
}
break 
case "logo":
   if(!isReg) return enviar(respuesta.registro)
    if (!q)
        return enviar("❌ Qual logo você quer? Ex: logo Microsoft");

    const logo = await pegarLogo(q);

    if (!logo)
        return enviar("❌ Não encontrei essa empresa.");

    await sock.sendMessage(from, {
        image: { url: logo.imagem },
        caption: `🏢 ${logo.nome}\n📈 ${logo.ticker || "N/A"}`
    });

break;
case 'togif': {
  if (!isReg) return enviar(respuesta.registro);

  const quotedSticker = getQuotedSticker(info);
  if (!quotedSticker) return enviar('*[ ❗ ] Marque uma figurinha!*');

  if (!isAnimatedSticker(quotedSticker)) {
    return enviar('*[ ❗ ] Marque uma figurinha animada!*');
  }

  try {
    enviar('[❗] convertendo em gif');

    const mediaPath = await downloadAndSaveMediaMessage(quotedSticker);
    const conv = await webp_mp4(mediaPath);
    const mp4 = await getBuffer(conv.result);

    await sock.sendMessage(
      from,
      { video: mp4, gifPlayback: true, fileName: 'stick.gif' },
      { quoted: info }
    );

    fs.unlinkSync(mediaPath);
  } catch (e) {
    console.log(e);
    enviar('Erro ao converter para gif');
  }
  break;
}
case 'encurtalink':
if(!q) return enviar(`Ex: /encurtalink youtube.com`)
try {
link = q
anu = await axios.get(`https://tinyurl.com/api-create.php?url=${link}`)
enviar(`${anu.data}`)
} catch (e) {
emror = String(e)
enviar(`${e}`)
}
break

case 'velha': {
  if (!isReg) return enviar(respuesta.registro)
if (!isGroup) return enviar(`*Comando somente pra grupos*

*Olá ${pushname} acesse:* https://chat.whatsapp.com/DbPvdtxHlFDBx34fgGS9Wh para usar este comando‼️`)

let mentioned = obtenerMencionado(info)

if (fs.existsSync(`./db/tictactoe/db/${from}.json`)) {
const boardnow = setGame(`${from}`)
const matrix = boardnow._matrix

const chatMove = `*🎮Ꮐ̸Ꭺ̸Ꮇ̸Ꭼ̸ Ꭰ̸Ꭺ̸ Ꮩ̸Ꭼ̸Ꮮ̸Ꮋ̸Ꭺ̸🕹️*

[❗] Alguém está jogando no momento...

@${boardnow.X} VS @${boardnow.O}

❌ : @${boardnow.X}
⭕ : @${boardnow.O}

Sua vez : @${boardnow.turn == "X" ? boardnow.X : boardnow.O}

${matrix[0][0]}  ${matrix[0][1]}  ${matrix[0][2]}
${matrix[1][0]}  ${matrix[1][1]}  ${matrix[1][2]}
${matrix[2][0]}  ${matrix[2][1]}  ${matrix[2][2]}
`

sock.sendMessage(from, {
text: chatMove,
mentions: [boardnow.X, boardnow.O] 
}, { quoted: info })
return
}

if (!mentioned) return enviar(`*⟅❗⟆ Jogue com alguém!*
*Para iniciar a partida: /velha @membro do gp*`)

const boardnow = setGame(`${from}`)
console.log(`Start TicTacToe ${boardnow.session}`)

boardnow.status = false
boardnow.X = sender
boardnow.O = mentioned

fs.writeFileSync(`./db/tictactoe/db/${from}.json`,
JSON.stringify(boardnow, null, 2)
)

sock.sendMessage(from, {
text: `*『📌ᎬՏᏢᎬᎡᎪΝᎠϴ ϴ ϴᏢϴΝᎬΝͲᎬ⚔️』*

*O jogador @${sender} está te desafiando para uma partida de jogo da velha*

*@${mentioned} envie a letra 『S』 para aceitar ou 『N』 para recusar o desafio*`,
mentions: [sender, mentioned]
}, { quoted: info })

break
}

     

case 'resetarvelha':
case 'resetavelha':  
case 'resetarv':
case 'resetav': 
case 'rv': 
if (!isReg) return enviar(respuesta.registro)
if (!isGroup) return enviar(`*Comando somente pra grupos*

*Ola ${pushname} acesse:* https://chat.whatsapp.com/DbPvdtxHlFDBx34fgGS9Wh para usar este comando‼️`) 
if (fs.existsSync("./db/tictactoe/db/" + from + ".json")) {
fs.unlinkSync("./db/tictactoe/db/" + from + ".json");
enviar(`Jogo da velha resetado com sucesso nesse grupo!`);
} else {
enviar(`Não a nenhuma sessão em andamento...`);
}
break
case 'enquete':
  if (!isReg) return enviar(respuesta.registro)
if(!isGroup) return enviar("`Este comando somente pode ser usando em grupos`")
if(!isGroupAdmins) return enviar("`somente adminitradores podem usar esse comando`")
  const sendAsPoll = (jid, name = '', values = [], selectableCount = 0) => { return sock.sendMessage(jid, { poll: { name, values, selectableCount }}) }

if(!q.includes('/') || !q.includes('|')) return enviar(`Olha só como faz ${pushname}

/enquete vai me seguir no insta? |sim/não/tlvz`)
luck1 = q.split('|')[0]
luck2 = q.split('|')[1]
math1 = `${luck2} `
math2 = []
for(i = 0; i < math1.length; i++) {
math2.push({sla: math1.split(math1.slice(i+1))[0].slice(i)})
}
math3 = 1
for(i = 0; i < math2.length; i++) {
if(math2[i].sla.includes('/')) {
math3 += 1
}
}
if(math3 < 2) {
enviar(`Defina ao mínimo duas alternativas de respostas...`)
} else {
math4 = []
for(i = 0; i < math3; i++) {
math4.push(luck2.split('/')[i])
}
sendAsPoll(from, luck1, math4)
}
break


case 'settexto': {
  if (!isReg) return enviar(respuesta.registro)
if (!isGroup) return enviar('❌ Apenas em grupos!')
if (!isGroupAdmins) return enviar('❌ Apenas administradores!')
if (!text) return enviar('✏️ Use: .setwelcome Sua mensagem aqui')

const fs = require('fs')
const pathMod = require('path')
const path = './settings/Grupo/Json/welkom.json'

let welkom = {}
if (fs.existsSync(path)) {
  welkom = JSON.parse(fs.readFileSync(path))
}

welkom[from] = {
  message: text
}

fs.writeFileSync(path, JSON.stringify(welkom, null, 2))

enviar('✅ Mensagem personalizada salva com sucesso!')
}
break
case 'lid':
case 'jid': {
  if (!isReg) return enviar(respuesta.registro)

  let mentioned = info.message?.extendedTextMessage?.contextInfo?.mentionedJid || []
  let quoted = info.message?.extendedTextMessage?.contextInfo?.participant

  // Se marcou alguém
  if (mentioned.length > 0) {
    let txt = '*👤 JID(s) encontrado(s):*\n\n'
    mentioned.forEach(jid => {
      txt += `• ${jid}\n`
    })
    return enviar(txt)
  }

  // Se respondeu alguém
  if (quoted) {
    return enviar(`👤 JID:\n${quoted}`)
  }

  // Se for em grupo e não marcou ninguém → pega você mesmo
  if (isGroup) {
    return enviar(`👤 Seu JID:\n${sender}`)
  }

  // Se for no privado
  return enviar(`👤 JID:\n${sender}`)
}
break
case 'addrep': {
      if (!isReg) return enviar(respuesta.registro)
    const repadd = Math.floor(Math.random() * 1000) + 1; // 1 até 1000
    const alvo = '69011534541013@lid'; // ID do usuário

    addRep(alvo, repadd);

    console.log(`Reputação adicionada: +${repadd} para ${alvo}`);
}
break;
case 'prem': {

if (!isOwner) return enviar(respuesta.miowner)

let mentioned = info.message?.extendedTextMessage?.contextInfo?.mentionedJid || []

if (!args[0]) return enviar('/prem add @usuario 7d')

if (args[0] === 'add') {

if (!args[2]) return enviar('Informe o tempo. Ex: 1d, 7d, 30d')

let duracao = args[2] // ex: 7d

// calcula data final
let dataExpira = moment()
  .tz('America/Sao_Paulo')
  .add(Number(duracao.replace(/\D/g, '')), duracao.includes('d') ? 'days' :
       duracao.includes('h') ? 'hours' :
       duracao.includes('m') ? 'minutes' : 'days')
  .format('DD/MM/YYYY [às] HH:mm:ss')

if (mentioned.length === 1) {

let jid = mentioned[0]

premium.addPremiumUser(jid, duracao, _premium)

await enviar(`╭━━━━ 『 *𝙿𝚁𝙴𝙼𝙸𝚄𝙼* 』 ━━━╮
┃
┣ *ID:* ${jid}
┣ *Plano:* ${duracao}
┣ *Válido até:* ${dataExpira}
┃
╰━━━━ 『 Charlotte Gremory 』 ━━━╯`)

await sock.sendMessage(jid, {
text: `✨ Você agora é VIP ❤️

🗓️ Válido até: ${dataExpira}

Aproveite seus benefícios!`
})

} else {

if (!args[1]) return enviar('Informe o número.')

let jid = args[1] + '@s.whatsapp.net'

premium.addPremiumUser(jid, duracao, _premium)

await enviar(`Premium ativado para ${jid}\nVálido até: ${dataExpira}`)

await sock.sendMessage(jid, {
text: `✨ Você agora é VIP ❤️\nVálido até: ${dataExpira}`
})

}

}

else if (args[0] === 'del') {

if (!args[1]) return enviar('Informe o número.')

let jid = args[1] + '@s.whatsapp.net'

if (!premium.checkPremiumUser(jid, _premium))
return enviar('Esse usuário não é premium.')

_premium.splice(
premium.getPremiumPosition(jid, _premium),
1
)

fs.writeFileSync(premiumPath, JSON.stringify(_premium, null, 2))

await enviar('Premium removido com sucesso.')

}

else {
await enviar('/prem add ou /prem del')
}

}
break





















// COMANDOS SIN PREFIJO




default:
  module.exports = {
  baixarTikTokRapid
}; {
  const result = fs.readFileSync('./Gremory/media/baka.ogg')
  await sock.sendMessage(from, {
    audio: result,
    mimetype: 'audio/mp4',
    ptt: true
  }, { quoted: info })
  break
}
    
/// 🚫 ANTILINK MEJORADO CON DEPURACIÓN Y COMPATIBILIDAD LID/JID

const { jidNormalizedUser } = require("@whiskeysockets/baileys");
const texto = (budy || "").toLowerCase()

if (isGroup && isAntiLink && !isGroupAdmins && !isOwner) {
  if (
    texto.includes(".com") ||
    texto.includes("http://") ||
    texto.includes("https://") ||
    texto.includes("//vm.tiktok") ||
    texto.includes("//s.kwai.app/") ||
    texto.includes("instagram.com/") ||
    texto.includes("youtube.com") ||
    texto.includes("youtu.be") ||
    texto.includes("www.")
  ) {
    console.log("⚠️ Enlace detectado:", texto)

    if (!isBotGroupAdmins) return enviar("⚠️ Não sou admin, não posso banir.")

    const groupMetadata = await sock.groupMetadata(from)
    const member = groupMetadata.participants.find(p => p.id === sender)
    if (!member) return console.log("⚠️ O usuário não está no grupo")

    const Kick = jidNormalizedUser(sender)
    console.log("👞 Tentando expulsar:", Kick)

    try {
      console.log("🗑️ Apagando mensagem...")
      await sock.sendMessage(from, {
        delete: {
          remoteJid: from,
          fromMe: false,
          id: info.key.id,
          participant: sender
        }
      })

      console.log("🚷 Expulsando usuário...")
      const result = await sock.groupParticipantsUpdate(from, [Kick], "remove")
      console.log("✅ Resultado expulsão:", result)

      const audio = fs.readFileSync(`./Gremory/media/ban3.ogg`)
      sock.sendMessage(from, { audio, mimetype: 'audio/mp4', ptt: true }, { quoted: info })

    } catch (err) {
      console.log("❌ Error al ejecutar antilink:")
      console.log("Mensaje:", err.message)
      console.log("Stack completo:", err)
      await enviar(`⚠️ Não posso expulsar o @${sender.split("@")[0]}.\nMotivo: ${err.message}`, { mentions: [sender] })
    }
  }
}




    
   if (budy.startsWith('=>Duueño')) {
    if (!isOwner) return enviar(respuesta.miowner)
        function Return(sul) {
             sat = JSON.stringify(sul, null, 2)
                  bang = util.format(sat)
                       if (sat == undefined) {
                            bang = util.format(sul)
                            }
                            enviar(bang)
                    }
                    try {
                        enviar(util.format(eval(`(async () => { return ${budy.slice(3)} })()`)))
                    } catch (e) {
                        enviar(String(e))
                    }
                }
                    		      		      		      		      		      		      		      
}
 
 } catch (e) {

 e = String(e)
if (!e.includes("this.isZero") && !e.includes("Could not find MIME for Buffer <null>") && !e.includes("Cannot read property 'conversation' of null") && !e.includes("Cannot read property 'contextInfo' of undefined") && !e.includes("Cannot set property 'mtype' of undefined") && !e.includes("jid is not defined")) {
console.log('Error : %s', color(e, 'red'))
}
 
 }   
 

 
        
    })


    
}

///////////MODIFIC INDEX 
startProo()
fs.watchFile('./index.js', (curr, prev) => {
if (curr.mtime.getTime() !== prev.mtime.getTime()) {
console.log(color('  [❗] a index foi modificada,',"blue"));
process.exit()
}
})

process.on('multipleResolves', (type, reason, promise) => {
  //console.log(`🚫 Erro Detectado\n\n` + type, promise, reason)
});
process.on('unhandRejection', (reason, promise) => {
  //console.log(`🚫 Erro Detectado:\n\n` + reason, promise)
});
process.on('uncaughtException', (error, origin) => {
  //console.log(`🚫 Erro Detectado:\n\n` + error, origin)
});
process.on('uncaughtExceptionMonitor', (error, origin) => {
  //console.log(`🚫 Erro Detectado:\n\n` + error, origin)
})

 
