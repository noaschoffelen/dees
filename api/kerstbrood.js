const { sanitizeHeaderValue, isValidEmail, isRateLimited } = require("./_utils");

/* Kerstbrood bestellen: zet de bestelling in de Google Sheet van Dees (via een
   Apps Script-webapp, zie docs/kerstbrood-apps-script.gs), mailt hem naar
   info@ en stuurt de klant een bevestiging. Ophalen + betalen op 24 december.

   Env vars (Vercel, Production + Preview):
   - RESEND_API_KEY          (bestond al)
   - KERSTBROOD_SHEET_URL    de /exec-URL van de Apps Script-webapp
   - KERSTBROOD_SHEET_GEHEIM hetzelfde geheim als in de Script Properties (GEHEIM) */

const TO = "info@deestilburg.nl";
const FROM_ADDRESS = "info@deestilburg.nl";

/* Na dit moment neemt de site geen bestellingen meer aan (ook ingesteld in js/kerstbrood.js). */
const BESTELLEN_TOT = new Date("2026-12-20T23:59:59+01:00");
const OPHALEN = "donderdag 24 december tussen 10:00 en 16:00";

const BRODEN = [
  { key: "blond", naam: "Blond (800 g)" },
  { key: "pittenZaden", naam: "Pitten & Zaden (800 g)" },
  { key: "volkoren", naam: "Volkoren (800 g)" },
];
const MAX_PER_BROOD = 20;

function aantal(waarde) {
  const n = Number(waarde);
  return Number.isInteger(n) && n >= 0 ? n : NaN;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

async function stuurMail(body) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
}

async function zetInSheet(rij) {
  const url = process.env.KERSTBROOD_SHEET_URL;
  if (!url) throw new Error("KERSTBROOD_SHEET_URL ontbreekt");
  const geheim = process.env.KERSTBROOD_SHEET_GEHEIM || "";
  if (!geheim) throw new Error("KERSTBROOD_SHEET_GEHEIM ontbreekt");
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ geheim, ...rij }),
    redirect: "follow",
  });
  const tekst = await r.text();
  let antwoord;
  try { antwoord = JSON.parse(tekst); } catch { throw new Error(`Sheet gaf geen JSON (${r.status}): ${tekst.slice(0, 200)}`); }
  if (!antwoord.ok) throw new Error(`Sheet weigerde: ${antwoord.error || "onbekend"} (geheim op de website is ${geheim.length} tekens)`);
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  if (isRateLimited(req)) {
    res.status(429).json({ error: "Te veel verzoeken. Probeer het over een paar minuten opnieuw." });
    return;
  }

  const body = req.body || {};
  const { naam, email, telefoon, opmerking, website } = body;

  if (website) {
    res.status(200).json({ ok: true, bestelnummer: "—" });
    return;
  }

  if (Date.now() > BESTELLEN_TOT.getTime()) {
    res.status(410).json({ error: "Bestellen voor kerst is helaas gesloten. Kom gerust langs, er ligt altijd vers brood!" });
    return;
  }

  if (!naam || !email || !telefoon) {
    res.status(400).json({ error: "Naam, e-mailadres en telefoonnummer zijn verplicht." });
    return;
  }
  if (!isValidEmail(email)) {
    res.status(400).json({ error: "Vul een geldig e-mailadres in." });
    return;
  }

  const aantallen = {};
  for (const b of BRODEN) {
    const n = aantal(body[b.key] === undefined || body[b.key] === "" ? 0 : body[b.key]);
    if (Number.isNaN(n) || n > MAX_PER_BROOD) {
      res.status(400).json({ error: `Kies voor ${b.naam} een aantal tussen 0 en ${MAX_PER_BROOD}.` });
      return;
    }
    aantallen[b.key] = n;
  }
  const totaal = BRODEN.reduce((som, b) => som + aantallen[b.key], 0);
  if (totaal < 1) {
    res.status(400).json({ error: "Kies minstens één brood." });
    return;
  }

  const naamVeilig = sanitizeHeaderValue(naam).slice(0, 80) || "Klant website";
  const opmerkingKort = String(opmerking || "").slice(0, 1000);
  const telefoonKort = String(telefoon).slice(0, 40);
  const bestelnummer = "K" + Date.now().toString(36).slice(-5).toUpperCase();
  const tijdstip = new Date().toLocaleString("nl-NL", { timeZone: "Europe/Amsterdam" });

  const regels = BRODEN.filter((b) => aantallen[b.key] > 0).map((b) => `${aantallen[b.key]}× ${b.naam}`);

  /* 1. Spreadsheet */
  let inSheet = true;
  let sheetFout = "";
  try {
    await zetInSheet({
      bestelnummer, tijdstip, naam: String(naam).slice(0, 80), email, telefoon: telefoonKort,
      ...aantallen, totaal, opmerking: opmerkingKort, ophalen: "24-12-2026",
    });
  } catch (err) {
    inSheet = false;
    sheetFout = String((err && err.message) || err).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").slice(0, 300);
    console.error("Kerstbrood sheet:", err);
  }

  /* 2. Mail naar Dees (vangnet: ook als de sheet hapert, komt de bestelling binnen) */
  let naarDees = true;
  try {
    await stuurMail({
      from: `${naamVeilig} <${FROM_ADDRESS}>`,
      to: [TO],
      reply_to: email,
      subject: `Bestelling brood voor kerst ${bestelnummer} — ${naamVeilig}`,
      text:
        (inSheet ? "" : `LET OP: deze bestelling is NIET in de spreadsheet gekomen, zet hem er zelf in.\n(Technische reden: ${sheetFout})\n\n`) +
        `Bestelnummer: ${bestelnummer}\n` +
        `Naam: ${naam}\nE-mail: ${email}\nTelefoon: ${telefoonKort}\n\n` +
        `${regels.join("\n")}\n(totaal ${totaal} ${totaal === 1 ? "brood" : "broden"})\n\n` +
        `Ophalen: ${OPHALEN}, betalen bij ophalen.\n\n` +
        `Opmerking:\n${opmerkingKort || "-"}`,
    });
  } catch (err) {
    naarDees = false;
    console.error("Kerstbrood mail Dees:", err);
  }

  if (!inSheet && !naarDees) {
    res.status(502).json({ error: "Je bestelling kon niet worden verstuurd. Probeer het later opnieuw of bel ons even." });
    return;
  }

  /* 3. Bevestiging naar de klant (mag mislukken zonder dat de bestelling vervalt) */
  try {
    const voornaam = String(naam).trim().split(/\s+/)[0];
    await stuurMail({
      from: `Dees <${FROM_ADDRESS}>`,
      to: [email],
      reply_to: TO,
      subject: `Je brood voor kerst bij Dees staat klaar op 24 december (${bestelnummer})`,
      text:
        `Hoi ${voornaam},\n\n` +
        `Dankjewel voor je bestelling! Dit hebben we voor je genoteerd:\n\n` +
        `${regels.join("\n")}\n\n` +
        `Bestelnummer: ${bestelnummer}\n` +
        `Ophalen: ${OPHALEN} bij Dees, Korte Tuinstraat 22, Tilburg.\n` +
        `Betalen doe je bij het ophalen.\n\n` +
        `Iets veranderen of een vraag? Beantwoord gewoon deze mail.\n\n` +
        `Fijne feestdagen!\nDees — brood • ateliers • koffie`,
      html:
        `<div style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:#1a1a1a;max-width:520px">` +
        `<p>Hoi ${escapeHtml(voornaam)},</p>` +
        `<p>Dankjewel voor je bestelling! Dit hebben we voor je genoteerd:</p>` +
        `<p style="background:#fbf3e6;border-left:4px solid #F11F0A;padding:12px 16px;margin:16px 0">` +
        regels.map(escapeHtml).join("<br>") +
        `</p>` +
        `<p><strong>Bestelnummer:</strong> ${bestelnummer}<br>` +
        `<strong>Ophalen:</strong> ${OPHALEN} bij Dees, Korte Tuinstraat 22, Tilburg<br>` +
        `<strong>Betalen:</strong> bij het ophalen</p>` +
        `<p>Iets veranderen of een vraag? Beantwoord gewoon deze mail.</p>` +
        `<p>Fijne feestdagen!<br><strong style="color:#F11F0A">Dees</strong> — brood • ateliers • koffie</p>` +
        `</div>`,
    });
  } catch (err) {
    console.error("Kerstbrood bevestiging klant:", err);
  }

  res.status(200).json({ ok: true, bestelnummer });
};
