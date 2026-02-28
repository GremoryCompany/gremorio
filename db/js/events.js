const fs = require(`fs`)
const path = require('path')
const util = require('util');

const renamePromise = util.promisify(fs.rename);

const { saveJSON, sendHours, contarData } = require(`../../config.js`)

const eventsgrouppath = `./db/json/events.json`

const imagepathevent = (from, id) => {return eventsgrouppath.split('events.json')[0] + 'image/event-' + from + (id ? '-' + id : '') + '.jpg'}
//const imagepathevent = (from, id) => {return './event-' + from + (id ? '-' + id : '') + '.jpg'}

if(!fs.existsSync(eventsgrouppath)) {fs.writeFileSync(eventsgrouppath, JSON.stringify([]))}

/**
 * @typedef {Object} EventData
 * @property {string} id O identificador único do evento.
 * @property {boolean} start Determinante se o evento já começou.
 * @property {boolean} finish Determinante se o evento já terminou.
 * @property {string} adm O identificador do administrador que criou o evento.
 * @property {string} title O título ou nome do evento.
 * @property {string | undefined} image imagem do evento se existir.
 * @property {string[]} participants Uma lista de nomes ou identificadores dos participantes. Ex: ['pessoa 1', 'pessoa 2'].
 * @property {string} date A data e hora do evento no formato 'DD/MM/YYYY HH:mm:ss'.
 * @property {string} emoji Um emoji associado ao evento. Ex: '❤'.
 */

/**
 * @typedef {Object} EventGroup
 * @property {string} groupId O identificador único do grupo de eventos.
 * @property {EventData[]} data Uma matriz contendo os dados dos eventos pertencentes a este grupo.
 */

/**
 * Contém o array de grupos de eventos lido de um arquivo JSON.
 *
 * @type {EventGroup[]}
 * @constant
 */
const eventsGroup = JSON.parse(fs.readFileSync(eventsgrouppath))

function saveEvents() {return saveJSON(eventsGroup, eventsgrouppath)}

async function renameImageEvent(from, id) {
    let imagepath =  eventsgrouppath.split('events.json')[0] + 'image'
    let imagedata = {
        old: {
            name: imagepathevent(from).split('/')[imagepathevent(from).split('/').length - 1]
        },
        new: {
            name: imagepathevent(from, id).split('/')[imagepathevent(from, id).split('/').length - 1]
        }
    }
    let oldpath = path.join(imagepath, imagedata.old.name);
    let newpath = path.join(imagepath, imagedata.new.name);
    
    try {
        await renamePromise(oldpath, newpath);
    } catch (err) {
        console.error(`❌ Erro ao renomear o arquivo:`, err);
    }
}

const infoGroupInEvents = (from) => {
    let AB = eventsGroup.filter(i => i.groupId == from)
    return {
        exists: AB.length > 0,
        data: AB.length > 0 ? AB[0] : undefined
    }
}

function adcGroupInEvents(from) {
    if(!infoGroupInEvents(from).exists) {
        eventsGroup.push({groupId: from, data: []})
        saveEvents()
    }
}

function rmGroupOfEvents(ids) {
    let groups = Array.isArray(ids) ? ids : [ids]
    let fixgroupevents = []
    for(var infoEvents of eventsGroup) {
        if(groups.indexOf(infoEvents.groupId) < 0) {
            fixgroupevents.push(infoEvents)
        }
    }
    saveJSON(fixgroupevents, eventsgrouppath)
}

function adcEvent(from, sender, title, date, emoji, start = false) {
    let data = infoGroupInEvents(from).data
    let id = sendHours('DDMMYYHHmmss')
    let imagepath = imagepathevent(from)
    if(fs.existsSync(imagepath)) {renameImageEvent(from, id)}
    data.data.push({
        id,
        start,
        finish: false,
        adm: sender,
        title,
        image: fs.existsSync(imagepath) ? imagepathevent(from, id) : undefined,
        participants: [],
        date,
        emoji
    })
    saveEvents()
}

const getEvents = (ids = String('') || []) => {
    let events = Array.isArray(ids) ? ids : [ids]
    let ge = []
    for(var a of eventsGroup) {
        if(a.data.length > 0) {
            for(var b of a.data) {
                if(events.indexOf(b.id) >= 0) {
                    ge.push({...b, groupId: a.groupId})
                }
            }
        }
    }
    return ge
}

const infoEventsEmoji = (emojis = String('') || [], from) => {
    let events = Array.isArray(emojis) ? emojis : [emojis]
    let ge = []
    for(var a of eventsGroup) {
        if(a.data.length > 0) {
            for(var b of a.data) {
                if(from != undefined) {
                    if(events.indexOf(b.emoji) >= 0 && a.groupId == from) {
                        ge.push({...b, groupId: a.groupId})
                    }
                } else {
                    if(events.indexOf(b.emoji) >= 0) {
                        ge.push({...b, groupId: a.groupId})
                    }
                }
            }
        }
    }
    return ge
}

function setStart(ids = String('') || [], start = true) {
    let ge = getEvents(ids)
    if(ge.length > 0) {
        let data = infoGroupInEvents(ge[0].groupId)
        if(data.exists) {
            let events = Array.isArray(ids) ? ids : [ids]
            let fixevents = []
            for(var eventsData of data.data.data) {
                if(events.indexOf(eventsData.id) < 0 && eventsData.start != start) {
                    eventsData.start = start
                }
                fixevents.push(eventsData)
            }
            data.data.data = fixevents
            saveEvents()
        }
    }
}

function setEmoji(ids = String('') || [], emoji) {
    let ge = getEvents(ids)
    if(ge.length > 0) {
        let data = infoGroupInEvents(ge[0].groupId)
        if(data.exists) {
            let events = Array.isArray(ids) ? ids : [ids]
            let fixevents = []
            for(var eventsData of data.data.data) {
                if(events.indexOf(eventsData.id) < 0) {
                    eventsData.emoji = emoji
                }
                fixevents.push(eventsData)
            }
            data.data.data = fixevents
            saveEvents()
        }
    }
}

function existsIDinEvent(from, id) {
    let data = infoGroupInEvents(from)
    if(!data.exists) return false
    let findID = data.data.data.filter(item => item.id == id)
    return findID.length > 0
}

function rmEvent(ids = String('') || []) {
    let ge = getEvents(ids)
    if(ge.length > 0) {
        let from = ge[0].groupId
        let data = infoGroupInEvents(from)
        if(data.exists) {
            let events = Array.isArray(ids) ? ids : [ids]
            let fixevents = []
            for(var eventsData of data.data.data) {
                if(events.indexOf(eventsData.id) < 0) {
                    fixevents.push(eventsData)
                } else {
                    let pathmage = imagepathevent(from, eventsData.id)
                    if(fs.existsSync(pathmage)) {
                        fs.unlinkSync(pathmage)
                    }
                }
            }
            data.data.data = fixevents
            saveEvents()
        }
    }
}

function adcParticipant(id, sender) {
    let ge = getEvents(id)
    if(ge.length > 0) {
        let data = infoGroupInEvents(ge[0].groupId)
        if(data.exists) {
            let fixevents = []
            for(var eventsData of data.data.data) {
                if(eventsData.participants.indexOf(sender) < 0) {
                    eventsData.participants.push(sender)
                }
                fixevents.push(eventsData)
            }
            data.data.data = fixevents
            saveEvents()
        }
    }
}

/**
 * Gera uma lista (Array) de 60 datas consecutivas futuras,
 * começando 1 dia depois da data inicial fornecida.
 * * @param {string} startDateString A data inicial no formato DD/MM/YYYY (Ex: "06/11/2025").
 * @returns {string[]} Um array com 60 strings de datas no formato DD/MM/YYYY.
 */
function generateFutureDates(startDateString) {
    const dates = [];
    const parts = startDateString.split('/');

    // Validação básica do formato
    if (parts.length !== 3) {
        console.error("Formato de data inválido. Use DD/MM/YYYY.");
        return [];
    }

    // DD, MM, YYYY
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10); // Mês no formato 1-12
    const year = parseInt(parts[2], 10);

    // Cria um objeto Date. IMPORTANTE: O mês em JavaScript é baseado em 0 (Janeiro = 0, Dezembro = 11).
    let currentDate = new Date(year, month - 1, day);

    // Verifica se a data é válida
    if (isNaN(currentDate.getTime())) {
        console.error("Data de entrada não pôde ser interpretada. Verifique se o dia/mês/ano são válidos.");
        return [];
    }

    // 1. Avança para o primeiro dia após a data inicial (conforme solicitado: 1 dia depois)
    //currentDate.setDate(currentDate.getDate() + 1);

    // 2. Loop para gerar as 60 datas consecutivas
    for (let i = 0; i < 60; i++) {
        // Formata a data atual para o formato DD/MM/YYYY
        
        // Obtém o dia e adiciona zero à esquerda se for menor que 10 (padStart)
        const d = String(currentDate.getDate()).padStart(2, '0');
        // Obtém o mês (adiciona 1 porque o Date.getMonth() é baseado em 0)
        const m = String(currentDate.getMonth() + 1).padStart(2, '0');
        // Obtém o ano
        const y = currentDate.getFullYear();

        dates.push(`${d}/${m}/${y}`);

        // Avança para o próximo dia para o próximo ciclo do loop
        currentDate.setDate(currentDate.getDate() + 1);
    }

    return dates;
}

/**
 * Gera um Array com todos os horários do dia no formato HH:mm,
 * começando de "00:00" até "23:59".
 *
 * @returns {string[]} Um array contendo 1440 strings de horários (24 * 60).
 */
/**
 * Gera um Array com horários do dia no formato HH:mm,
 * em intervalos de 30 minutos, começando de "00:00" até "23:30".
 *
 * @returns {string[]} Um array contendo 48 strings de horários (24 horas * 2 intervalos/hora).
 */
function generateAllDayHours() {
    const timesArray = [];
    const intervalMinutes = [0, 30]; // Queremos apenas os minutos 00 e 30

    // Laço para as Horas (0 a 23)
    for (let hour = 0; hour < 24; hour++) {
        // Laço para os Minutos (apenas 0 e 30)
        for (const minute of intervalMinutes) {
            
            // Formatação: Adiciona um zero à esquerda (padStart(2, '0')) para horas e minutos.
            const formattedHour = String(hour).padStart(2, '0');
            const formattedMinute = String(minute).padStart(2, '0');

            // Cria a string do horário no formato HH:mm
            const timeString = `${formattedHour}:${formattedMinute}`;

            // Adiciona a string ao array
            timesArray.push(timeString);
        }
    }

    return timesArray;
}

const allHoursDay = generateAllDayHours();

function eventsFunc(astaup) {
    if(eventsGroup.length > 0) {
        var newEventData = []
        for(var aevef of eventsGroup) {
            var funcStart = true
            if(aevef.data.length > 0) {
                for(var bevef of aevef.data) {
                    var cont = contarData(bevef.date, sendHours('DD/MM/YYYY HH:mm:ss'), false)
                    if(cont.milissegundos <= 0 && bevef.start && !bevef.finish) {
                        bevef.finish = true
                        saveEvents()
                        let text = `🥳🎉 Atenção participantes!! Chegou o grande momento... O evento criado por @${bevef.adm.split('@')[0]} finalmente está disponível:
_"${bevef.title}"_`; let caption = text
                        let mentions = bevef.participants.indexOf(bevef.adm) < 0 ? [...bevef.participants, bevef.adm] : bevef.participants
                        if(bevef.image) astaup.sendMessage(aevef.groupId, {image: {url: bevef.image}, caption, mentions})
                        else astaup.sendMessage(aevef.groupId, {text, mentions})
                        var funcStart = false
                    }
                }
            }
            if(funcStart) {
                newEventData.push(aevef)
            }
        }
        if(newEventData.length > 0) {
            fs.writeFileSync(eventsgrouppath, JSON.stringify(newEventData, null, 2))
        }
    }
}

module.exports = {
    eventsGroup,
    saveEvents,
    infoGroupInEvents,
    adcGroupInEvents,
    rmGroupOfEvents,
    adcEvent,
    existsIDinEvent,
    rmEvent,
    getEvents,
    setEmoji,
    setStart,
    infoEventsEmoji,
    adcParticipant,
    generateFutureDates,
    allHoursDay,
    eventsFunc,
    imagepathevent
}