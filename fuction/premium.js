const fs = require('fs-extra')
const toMs = require('ms')

/**
 * Add premium user.
 * @param {string} userId 
 * @param {string} expired 
 * @param {object} _dir 
 */
const addPremiumUser = (userId, expired, _dir) => {
    const obj = { id: userId, expired: Date.now() + toMs(expired) }
    _dir.push(obj)
    fs.writeFileSync('./db/json/premium.json', JSON.stringify(_dir))
}

/**
 * Get premium user index position.
 * @param {string} userId 
 * @param {object} _dir 
 * @returns {Number}
 */
const getPremiumPosition = (userId, _dir) => {
    let position = null
    Object.keys(_dir).forEach((i) => {
        if (_dir[i].id === userId) {
            position = i
        }
    })
    if (position !== null) {
        return position
    }
}

/**
 * Get premium user expired.
 * @param {string} userId 
 * @param {object} _dir 
 * @returns {Number}
 */
const getPremiumExpired = (userId, _dir) => {
    let position = null
    Object.keys(_dir).forEach((i) => {
        if (_dir[i].id === userId) {
            position = i
        }
    })
    if (position !== null) {
        return _dir[position].expired
    }
}

/**
 * Check if is user premium.
 * @param {string} userId 
 * @param {object} _dir 
 * @returns {boolean}
 */
const checkPremiumUser = (userId, _dir) => {
    let status = false
    Object.keys(_dir).forEach((i) => {
        if (_dir[i].id === userId) {
            status = true
        }
    })
    return status
}

/**
 * Constantly checking premium.
 * @param {object} _dir 
 */
const expiredCheck = (_dir, sock) => {
    setInterval(() => {
        let position = null
        Object.keys(_dir).forEach((i) => {
            if (Date.now() >= _dir[i].expired) { 
                position = i
            }
        })
        if (position !== null) {
        const textExpired = `👤 @${_dir[position].id.replace("@s.whatsapp.net", "")}

📌 *Sua assinatura vip terminou, renove para continuar usando meus serviços. Entre em contato com meu dono: wa.me/+5521973747709 ou @loserzinn*

*Esperamos que a sua experiência tenha sido a melhor possível e que você retorne muitas outras vezes. Nos vemos em breve!*`;

sock.sendMessage("120363102510564889@g.us", { text: textExpired, mentions: [_dir[position].id] });

sock.sendMessage("120363102510564889@g.us", { text: `⚠️ _Vip expirado: wa.me/${_dir[position].id.replace("@s.whatsapp.net", "")}_` });

setTimeout(() => {
  sock.groupParticipantsUpdate("120363102510564889@g.us", [{ "phone": _dir[position].id, "participantType": "remove" }]);
}, 3000); 

              
            _dir.splice(position, 1)
            fs.writeFileSync('./db/json/premium.json', JSON.stringify(_dir))
        }
    }, 1000)
} 

/**
 * Get all premium user ID.
 * @param {object} _dir 
 * @returns {string[]}
 */
const getAllPremiumUser = (_dir) => {
    const array = []
    Object.keys(_dir).forEach((i) => {
        array.push(_dir[i].id)
    })
    return array
}

module.exports = {
    addPremiumUser,
    getPremiumExpired,
    getPremiumPosition,
    expiredCheck,
    checkPremiumUser,
    getAllPremiumUser
}
