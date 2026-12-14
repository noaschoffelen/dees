/**
 * Kerstbrood-bestellingen van deestilburg.nl → deze spreadsheet.
 *
 * Eenmalig instellen (in de spreadsheet zelf):
 * 1. Extensies → Apps Script. Vervang alles door deze code en klik op Opslaan.
 * 2. Projectinstellingen (tandwiel) → Scripteigenschappen → eigenschap toevoegen:
 *      GEHEIM = (een lange willekeurige tekst; dezelfde zet je in Vercel als
 *               KERSTBROOD_SHEET_GEHEIM)
 * 3. Implementeren → Nieuwe implementatie → type "Web-app".
 *      Uitvoeren als: Ikzelf · Wie heeft toegang: Iedereen
 *    Kopieer de URL die eindigt op /exec en zet die in Vercel als
 *    KERSTBROOD_SHEET_URL.
 *
 * Het script kijkt naar de kolomnamen in rij 1 van het eerste tabblad en vult
 * alleen de kolommen die het herkent (zie KOLOMMEN hieronder). Andere kolommen
 * (bijv. "Betaald" of "Opgehaald") blijven leeg, die vul je zelf in.
 * Heeft de sheet één kolom "Brood" + één kolom "Aantal", dan komt er per
 * soort brood een aparte regel.
 */

var KOLOMMEN = {
  bestelnummer: ['bestelnummer', 'nummer', 'nr', 'ordernummer', 'id'],
  tijdstip: ['tijdstip', 'besteldop', 'besteld', 'datumbestelling', 'besteldatum', 'timestamp', 'tijd', 'datum'],
  naam: ['naam', 'name', 'klant', 'voorenachternaam', 'volledigenaam'],
  email: ['email', 'emailadres', 'mail', 'mailadres'],
  telefoon: ['telefoon', 'telefoonnummer', 'tel', 'telnr', 'mobiel', 'mobielnummer'],
  blond: ['blond'],
  pittenZaden: ['pittenzaden', 'pittenenzaden', 'pitten'],
  volkoren: ['volkoren'],
  totaal: ['totaal', 'totaalaantal', 'aantalbroden'],
  opmerking: ['opmerking', 'opmerkingen', 'notitie', 'notities', 'bericht', 'toelichting'],
  ophalen: ['ophalen', 'ophaaldatum', 'ophaaldag', 'afhalen']
};
var BROODNAMEN = { blond: 'Blond (800g)', pittenZaden: 'Pitten & Zaden (800g)', volkoren: 'Volkoren (800g)' };

function norm_(s) {
  return String(s).toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]/g, '');
}

/* Kolomnaam → veld. Exacte match eerst, daarna "begint met" (bijv. "Blond 800g"). */
function veldVoor_(kop) {
  var k = norm_(kop);
  if (!k) return null;
  for (var veld in KOLOMMEN) if (KOLOMMEN[veld].indexOf(k) > -1) return veld;
  for (var v in KOLOMMEN) {
    for (var i = 0; i < KOLOMMEN[v].length; i++) {
      if (KOLOMMEN[v][i].length > 3 && k.indexOf(KOLOMMEN[v][i]) === 0) return v;
    }
  }
  if (k === 'brood' || k === 'soortbrood' || k === 'broodsoort') return '_brood';
  if (k === 'aantal') return '_aantal';
  return null;
}

/* Voorkomt dat ingevulde tekst als formule wordt uitgevoerd. */
function veilig_(waarde) {
  if (typeof waarde === 'string' && /^[=+\-@]/.test(waarde)) return "'" + waarde;
  return waarde;
}

function antwoord_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var data;
  try { data = JSON.parse(e.postData.contents); } catch (err) { return antwoord_({ ok: false, error: 'geen json' }); }

  var geheim = PropertiesService.getScriptProperties().getProperty('GEHEIM');
  if (!geheim || data.geheim !== geheim) return antwoord_({ ok: false, error: 'geen toegang' });

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    var koppen = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1)).getValues()[0];
    var velden = koppen.map(veldVoor_);

    var perSoort = velden.indexOf('_brood') > -1 && velden.indexOf('_aantal') > -1;
    var soorten = perSoort ? Object.keys(BROODNAMEN).filter(function (s) { return Number(data[s]) > 0; }) : [null];

    soorten.forEach(function (soort) {
      var rij = velden.map(function (veld) {
        if (!veld) return '';
        if (veld === '_brood') return soort ? BROODNAMEN[soort] : '';
        if (veld === '_aantal') return soort ? Number(data[soort]) : '';
        var w = data[veld];
        return w === undefined || w === null ? '' : veilig_(w);
      });
      sheet.appendRow(rij);
    });
    return antwoord_({ ok: true });
  } catch (err) {
    return antwoord_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
