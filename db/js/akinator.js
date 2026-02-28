const { chromium } = require("playwright")

async function startAkinator() {
  const browser = await chromium.launch({ headless: false }) // deixa false pra debug
  const context = await browser.newContext({
    userAgent:
      "Mozilla/5.0 (Linux; Android 12; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36",
    viewport: { width: 390, height: 844 },
    locale: "pt-BR",
    javaScriptEnabled: true,
  })

  const page = await context.newPage()

  await page.goto("https://pt.akinator.com/", { waitUntil: "networkidle" })
  await page.waitForTimeout(2500)

  // botão jogar
  const btn = page.locator("text=/jogar|play|começar/i").first()
  await btn.waitFor({ timeout: 15000 })
  await btn.click()

  await page.waitForTimeout(2000)

  // espera pergunta
  await page.waitForSelector("text=/\\?/", { timeout: 15000 })
  const question = await page.textContent("text=/\\?/")

  return { browser, page, question }
}

async function answerAkinator(page, optionIndex) {
  const buttons = await page.locator("button").all()
  if (!buttons[optionIndex]) throw "Opção inválida"

  await buttons[optionIndex].click()
  await page.waitForTimeout(1200)

  const question = await page.textContent("text=/\\?/").catch(() => null)
  return question
}

async function getGuess(page) {
  const guess = await page.textContent("h2, h3").catch(() => null)
  return guess
}

module.exports = {
  startAkinator,
  answerAkinator,
  getGuess,
}
