/* Kerstbrood bestellen (tijdelijk, december 2026).
   Bouwt een kleine teaser linksonder + een bestel-pop-up (<dialog>) en laadt
   zijn eigen css/kerstbrood.css. Elke link naar "#kerstbrood" opent de pop-up,
   dus deestilburg.nl/#kerstbrood is ook direct te delen (bijv. op Instagram).
   Na BESTELLEN_TOT verschijnt er niets meer; daarna kan het <script>-label weg. */
(function () {
  "use strict";

  var BESTELLEN_TOT = new Date("2026-12-20T23:59:59+01:00"); /* ook in api/kerstbrood.js */
  var SNEEUW_TOT = new Date("2026-12-26T23:59:59+01:00");      /* sneeuw in de header t/m 2e kerstdag */
  var nu = Date.now();
  if (nu > SNEEUW_TOT.getTime()) return;

  var css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "css/kerstbrood.css";
  document.head.appendChild(css);

  /* ---------- Sneeuw in de bovenste (gekleurde) sectie van de pagina ---------- */
  var kop = document.querySelector("main > section:first-of-type, .hero, .page-hero, .beeld-hero, .makers-hero");
  /* Losse vlokjes met elk een eigen plek, grootte, snelheid en zwiep: geen herkenbaar raster. */
  function maakSneeuw(laag, aantal) {
    var r = Math.random;
    for (var i = 0; i < aantal; i++) {
      var v = document.createElement("i");
      var duur = 14 + r() * 16;
      v.style.cssText =
        "--x:" + (r() * 100).toFixed(2) + "%;" +
        "--y:" + (r() * 100).toFixed(2) + "%;" +
        "--g:" + (2 + r() * 3.5).toFixed(1) + "px;" +
        "--o:" + (0.35 + r() * 0.55).toFixed(2) + ";" +
        "--zw:" + ((r() - 0.5) * 60).toFixed(0) + "px;" +
        "--duur:" + duur.toFixed(1) + "s;" +
        "--wacht:-" + (r() * duur).toFixed(1) + "s";
      laag.appendChild(v);
    }
  }
  function zetHoogte(laag, bron) { laag.style.setProperty("--h", (bron || laag).offsetHeight + "px"); }

  if (kop) {
    var sneeuw = document.createElement("div");
    sneeuw.className = "kerst-sneeuw";
    sneeuw.setAttribute("aria-hidden", "true");
    kop.classList.add("kerst-sneeuw-kop");
    kop.appendChild(sneeuw);
    maakSneeuw(sneeuw, window.innerWidth < 600 ? 28 : 60);
    zetHoogte(sneeuw, kop);
    window.addEventListener("resize", function () { zetHoogte(sneeuw, kop); });
    window.addEventListener("load", function () { zetHoogte(sneeuw, kop); });
  }

  if (nu > BESTELLEN_TOT.getTime() || !window.HTMLDialogElement) return;

  var BRODEN = [
    { key: "blond", naam: "Blond", gewicht: "800 g" },
    { key: "pittenZaden", naam: "Pitten & Zaden", gewicht: "800 g" },
    { key: "volkoren", naam: "Volkoren", gewicht: "800 g" }
  ];
  var MAX = 20;

  var hand = '<img class="hand-inline" src="assets/img/hands/h-right.svg" alt="" style="filter:brightness(0) invert(1)">';

  /* ---------- Pop-up ---------- */
  var dialog = document.createElement("dialog");
  dialog.className = "kerst";
  dialog.setAttribute("aria-labelledby", "kerst-titel");
  dialog.innerHTML =
    '<div class="kerst__sneeuw" aria-hidden="true"></div>' +
    '<button type="button" class="kerst__sluit" aria-label="Sluiten">×</button>' +
    '<div class="kerst__kop">' +
      '<p class="kerst__kicker">Kerst bij Dees</p>' +
      '<h2 id="kerst-titel" class="kerst__titel">Bestel je brood<br>voor kerst</h2>' +
      '<p class="kerst__intro">Vers zuurdesembrood uit onze eigen bakkerij voor de kerstdagen. ' +
        'Je haalt het op <strong>donderdag 24 december</strong> tussen 10:00 en 16:00 bij Dees, Korte Tuinstraat 22. Betalen doe je bij het ophalen. Bestellen kan tot en met zondag 20 december.</p>' +
      '<p class="kerst__stempel" aria-hidden="true"><span>Ophalen</span>24 dec</p>' +
    '</div>' +
    '<form class="kerst__form" action="/api/kerstbrood" method="POST" novalidate>' +
      '<fieldset class="kerst__broden"><legend>Welk brood wil je?</legend>' +
        BRODEN.map(function (b) {
          return '<div class="kerst__brood">' +
            '<label for="kb-' + b.key + '"><span class="kerst__brood-naam">' + b.naam + '</span>' +
              (b.gewicht ? '<span class="kerst__brood-gewicht">' + b.gewicht + '</span>' : "") + '</label>' +
            '<div class="kerst__stepper">' +
              '<button type="button" data-stap="-1" aria-label="Eén ' + b.naam + ' minder">−</button>' +
              '<input id="kb-' + b.key + '" name="' + b.key + '" type="number" inputmode="numeric" min="0" max="' + MAX + '" value="0" />' +
              '<button type="button" data-stap="1" aria-label="Eén ' + b.naam + ' meer">+</button>' +
            '</div></div>';
        }).join("") +
      '</fieldset>' +
      '<div style="position:absolute;left:-9999px" aria-hidden="true">' +
        '<label for="kb-website">Laat dit veld leeg</label>' +
        '<input id="kb-website" name="website" type="text" tabindex="-1" autocomplete="off" />' +
      '</div>' +
      '<div class="kerst__velden">' +
        '<div class="field"><label for="kb-naam">Naam</label><input id="kb-naam" name="naam" type="text" autocomplete="name" required /></div>' +
        '<div class="field"><label for="kb-email">E-mailadres</label><input id="kb-email" name="email" type="email" autocomplete="email" required /></div>' +
        '<div class="field"><label for="kb-telefoon">Telefoonnummer</label><input id="kb-telefoon" name="telefoon" type="tel" autocomplete="tel" required /></div>' +
        '<div class="field kerst__opmerking"><label for="kb-opmerking">Opmerking <span>(optioneel)</span></label><textarea id="kb-opmerking" name="opmerking" rows="2"></textarea></div>' +
      '</div>' +
      '<button type="submit" class="btn btn--red kerst__knop">Bestelling plaatsen ' + hand + '</button>' +
      '<p class="kerst__status" role="status" aria-live="polite"></p>' +
      '<p class="kerst__noot">Je krijgt een bevestiging per mail. We gebruiken je gegevens alleen voor deze bestelling — lees ons <a href="privacy">privacybeleid</a>.</p>' +
    '</form>' +
    '<div class="kerst__klaar" hidden tabindex="-1">' +
      '<p class="kerst__kicker">Gelukt!</p>' +
      '<h2 class="kerst__titel">Tot 24 december!</h2>' +
      '<p class="kerst__samenvatting"></p>' +
      '<button type="button" class="btn btn--red kerst__dicht">Sluiten</button>' +
    '</div>';
  document.body.appendChild(dialog);

  var popSneeuw = dialog.querySelector(".kerst__sneeuw");
  maakSneeuw(popSneeuw, 26);

  var form = dialog.querySelector("form");
  var status = dialog.querySelector(".kerst__status");
  var knop = dialog.querySelector(".kerst__knop");
  var klaar = dialog.querySelector(".kerst__klaar");

  function open(e) {
    if (e) e.preventDefault();
    if (dialog.open) return;
    dialog.showModal();
    document.documentElement.classList.add("kerst-open");
    verbergTeaser();
  }
  function sluit() { dialog.close(); }
  dialog.addEventListener("close", function () {
    document.documentElement.classList.remove("kerst-open");
    if (location.hash === "#kerstbrood") history.replaceState(null, "", location.pathname + location.search);
  });
  dialog.querySelector(".kerst__sluit").addEventListener("click", sluit);
  dialog.querySelector(".kerst__dicht").addEventListener("click", sluit);
  /* klik op de donkere achtergrond sluit ook */
  dialog.addEventListener("click", function (e) { if (e.target === dialog) sluit(); });

  /* − / + knoppen */
  dialog.querySelectorAll(".kerst__stepper").forEach(function (s) {
    var input = s.querySelector("input");
    s.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      var n = (parseInt(input.value, 10) || 0) + Number(b.dataset.stap);
      input.value = Math.max(0, Math.min(MAX, n));
      s.closest(".kerst__brood").classList.toggle("is-gekozen", input.value > 0);
    });
    input.addEventListener("input", function () {
      s.closest(".kerst__brood").classList.toggle("is-gekozen", parseInt(input.value, 10) > 0);
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var data = {};
    new FormData(form).forEach(function (w, k) { data[k] = typeof w === "string" ? w.trim() : w; });

    var totaal = 0, fout = "";
    BRODEN.forEach(function (b) {
      var n = Number(data[b.key] || 0);
      if (!Number.isInteger(n) || n < 0 || n > MAX) fout = "Kies voor " + b.naam + " een aantal tussen 0 en " + MAX + ".";
      totaal += n || 0;
    });
    if (!fout && totaal < 1) fout = "Kies minstens één brood.";
    if (!fout && (!data.naam || !data.email || !data.telefoon)) fout = "Vul je naam, e-mailadres en telefoonnummer in.";
    if (!fout && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) fout = "Vul een geldig e-mailadres in.";
    if (fout) { status.textContent = fout; status.classList.add("is-fout"); return; }

    status.classList.remove("is-fout");
    status.textContent = "Bezig met bestellen…";
    knop.disabled = true;

    fetch(form.action, {
      method: "POST",
      body: JSON.stringify(data),
      headers: { "Content-Type": "application/json", Accept: "application/json" }
    })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (body) {
          if (!r.ok) throw new Error((body && body.error) || "");
          var regels = BRODEN.filter(function (b) { return Number(data[b.key]) > 0; })
            .map(function (b) { return data[b.key] + "× " + b.naam + (b.gewicht ? " (" + b.gewicht + ")" : ""); });
          var p = klaar.querySelector(".kerst__samenvatting");
          p.textContent = "";
          p.append("Dankjewel " + data.naam.split(/\s+/)[0] + ", je bestelling staat genoteerd:");
          var ul = document.createElement("ul");
          regels.forEach(function (t) { var li = document.createElement("li"); li.textContent = t; ul.appendChild(li); });
          p.after(ul);
          var na = document.createElement("p");
          na.textContent = "Bestelnummer " + (body.bestelnummer || "") + ". Je krijgt een bevestiging per mail. Ophalen en betalen op donderdag 24 december tussen 10:00 en 16:00 bij Dees.";
          ul.after(na);
          form.hidden = true;
          klaar.hidden = false;
          klaar.focus();
        });
      })
      .catch(function (err) {
        status.classList.add("is-fout");
        status.textContent = (err && err.message) || "Er ging iets mis. Controleer je internetverbinding en probeer het opnieuw.";
      })
      .finally(function () { knop.disabled = false; });
  });

  /* ---------- Vaste knop linksonder (altijd zichtbaar tot de deadline) ---------- */
  var teaser = document.createElement("a");
  teaser.href = "#kerstbrood";
  teaser.className = "kerst-teaser";
  teaser.innerHTML =
    '<span class="kerst-teaser__ster" aria-hidden="true">✦</span>' +
    '<span><strong>Bestel je brood voor kerst</strong><span class="kerst-teaser__sub">Ophalen op 24 december</span></span>';
  document.body.appendChild(teaser);
  function verbergTeaser() { teaser.classList.remove("is-zichtbaar"); }
  function toonTeaser() { teaser.classList.add("is-zichtbaar"); }
  setTimeout(function () { if (!dialog.open) toonTeaser(); }, 800);
  dialog.addEventListener("close", toonTeaser);

  /* Alle links naar #kerstbrood openen de pop-up */
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href$="#kerstbrood"]');
    if (a) open(e);
  });
  /* Openen pas als de stijl er is, anders flitst hij ongestyled.
     Via de link (#kerstbrood) meteen; verder één keer per bezoek automatisch,
     kort na binnenkomst (sessionStorage: niet op elke pagina opnieuw). */
  function zodraStijlKlaar(fn) { if (css.sheet) fn(); else css.addEventListener("load", fn); }
  var AL_GETOOND = "dees-kerstbrood-getoond";
  var getoond = false;
  try { getoond = sessionStorage.getItem(AL_GETOOND) === "1"; sessionStorage.setItem(AL_GETOOND, "1"); } catch (_) { getoond = true; }
  if (location.hash === "#kerstbrood") {
    zodraStijlKlaar(function () { open(); });
  } else if (!getoond) {
    zodraStijlKlaar(function () { setTimeout(function () { if (!dialog.open) open(); }, 1500); });
  }
  window.addEventListener("hashchange", function () { if (location.hash === "#kerstbrood") open(); });
})();
