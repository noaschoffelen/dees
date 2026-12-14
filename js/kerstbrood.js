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

  /* Dun laagje sneeuw onderin de header */
  var NS = "http://www.w3.org/2000/svg";
  if (kop) {
    var laag = document.createElementNS(NS, "svg");
    laag.setAttribute("class", "kerst-sneeuwlaag");
    laag.setAttribute("viewBox", "0 0 1200 30");
    laag.setAttribute("preserveAspectRatio", "none");
    laag.setAttribute("aria-hidden", "true");
    laag.innerHTML = '<path d="M0 30 L0 12.6 Q27.4 7.2 54.8 16.2 Q79.7 10.8 104.5 14.9 Q138.9 6.1 173.3 9.6 Q212.3 4.5 251.3 9.4 Q287.9 5.1 324.5 9.8 Q349.9 6.3 375.3 13.7 Q424.7 4.4 474.1 10.4 Q503.9 4.9 533.6 15.9 Q586.9 12.1 640.2 15.3 Q675.6 10.5 711.0 19.7 Q735.0 13.8 759.0 18.4 Q790.9 4.2 822.8 10.6 Q849.2 4.9 875.5 12.4 Q924.5 7.5 973.5 11.0 Q1015.0 4.1 1056.4 16.0 Q1091.0 12.4 1125.6 15.0 Q1150.1 5.6 1174.6 9.7 Q1187.3 3.9 1200.0 14.0 L1200 30 Z"/>';
    kop.appendChild(laag);
  }

  /* Sneeuwkapjes op de letters van het grote DEES-logo (homepage). Het logo is een
     CSS-mask, dus de kapjes liggen als los SVG'tje precies over het logo heen;
     de vormen volgen de bovenrand van de letters (zelfde viewBox als het logo). */
  var logo = document.querySelector(".hero__logo");
  if (logo) {
    var houder = document.createElement("div");
    houder.className = "kerst-logo";
    logo.parentNode.insertBefore(houder, logo);
    houder.appendChild(logo);
    var kapjes = document.createElementNS(NS, "svg");
    kapjes.setAttribute("class", "kerst-kapjes");
    kapjes.setAttribute("viewBox", "0 0 984.273 463.58");
    kapjes.setAttribute("aria-hidden", "true");
    kapjes.innerHTML = 
      '<path d="M118 33 L122 25.6 L126 19.4 L130 14.6 L134 9.1 L138 3.8 L142 0.7 L146 -2.3 L150 -5 L154 -6.5 L158 -7.9 L162 -9.2 L166 -9.3 L170 -10.3 L174 -11.3 L178 -12.2 L182 -12.1 L186 -12.1 L190 -11.2 L194 -12.3 L198 -13.5 L202 -14.9 L206 -15.4 L210 -16 L214 -15.7 L218 -15.4 L222 -15.2 L226 -16 L230 -17.7 L234 -18.4 L238 -17.9 L242 -18.3 L246 -17.6 L250 -16.6 L254 -15.4 L258 -14.1 L262 -12.6 L266 -10.9 L270 -10 L274 -8 L278 -6 L282 -2.8 L286 -0.7 L290 2.4 L294 4.6 L298 8.7 L302 11.7 L306 15.8 L310 18.8 L314 22.8 L318 26 L322 31.3 L326 36 L330 44 L330 48 L326 44 L322 41 L318 37 L314 35 L310 32 L306 30 L302 27 L298 25 L294 22 L290 21 L286 19 L282 18 L278 16 L274 15 L270 14 L266 14 L262 13 L258 12 L254 11 L250 10 L246 9 L242 8 L238 8 L234 7 L230 7 L226 8 L222 8 L218 7 L214 6 L210 5 L206 5 L202 5 L198 6 L194 7 L190 8 L186 7 L182 7 L178 7 L174 8 L170 9 L166 10 L162 10 L158 11 L154 12 L150 13 L146 15 L142 17 L138 19 L134 23 L130 27 L126 30 L122 34 L118 37 Z"/>'
      + '<path d="M420 58 L424 50.5 L428 46.3 L432 42.5 L436 40.1 L440 37.1 L444 33.4 L448 29.9 L452 26.7 L456 24.7 L460 23.7 L464 21.8 L468 20.7 L472 19.5 L476 18 L480 15.4 L484 12.6 L488 11.7 L492 9.9 L496 8.1 L500 7.5 L504 6.1 L508 6.1 L512 6.4 L516 7.1 L520 8 L524 10.2 L528 11.5 L532 12.8 L536 14.2 L540 16.5 L544 17.7 L548 20 L552 23.3 L556 27 L560 34 L560 38 L556 35 L552 33 L548 31 L544 30 L540 30 L536 29 L532 29 L528 29 L524 29 L520 28 L516 28 L512 28 L508 28 L504 28 L500 29 L496 29 L492 30 L488 31 L484 31 L480 33 L476 35 L472 36 L468 37 L464 38 L460 40 L456 41 L452 43 L448 46 L444 49 L440 52 L436 54 L432 55 L428 57 L424 59 L420 62 Z"/>'
      + '<path d="M668 25 L672 19.3 L676 14.9 L680 12.2 L684 11.1 L688 9.5 L692 9.3 L696 8.4 L700 7.6 L704 5.5 L708 5.2 L712 4.5 L716 3.5 L720 3.3 L724 2.2 L728 1.4 L732 0 L736 1.3 L740 2.1 L744 4.4 L748 8 L752 11.7 L756 15.3 L760 18.8 L764 22.3 L768 27 L772 33 L772 37 L768 35 L764 32 L760 30 L756 28 L752 26 L748 24 L744 22 L740 21 L736 21 L732 20 L728 21 L724 21 L720 21 L716 20 L712 20 L708 20 L704 20 L700 22 L696 23 L692 24 L688 24 L684 25 L680 25 L676 26 L672 28 L668 29 Z"/>'
      + '<path d="M830 9 L834 0.3 L838 -3.5 L842 -6.6 L846 -8.2 L850 -9.2 L854 -10.6 L858 -11.7 L862 -12.5 L866 -13.3 L870 -13.3 L874 -13.6 L878 -13.2 L882 -14.3 L886 -15.6 L890 -15.9 L894 -17.2 L898 -17.2 L902 -16.7 L906 -15.5 L910 -12.8 L914 -10.5 L918 -5.8 L922 -1.9 L926 3 L930 5.9 L934 9.6 L938 13.3 L942 18.1 L946 23.6 L946 31 L942 28 L938 25 L934 23 L930 21 L926 20 L922 17 L918 15 L914 12 L910 11 L906 9 L902 8 L898 7 L894 6 L890 6 L886 5 L882 5 L878 5 L874 4 L870 4 L866 4 L862 5 L858 6 L854 7 L850 8 L846 8 L842 8 L838 9 L834 10 L830 13 Z"/>';
    houder.appendChild(kapjes);
    var legKapjes = function () {
      kapjes.style.left = logo.offsetLeft + "px";
      kapjes.style.top = logo.offsetTop + "px";
      kapjes.style.width = logo.offsetWidth + "px";
      kapjes.style.height = logo.offsetHeight + "px";
    };
    legKapjes();
    window.addEventListener("resize", legKapjes);
    window.addEventListener("load", legKapjes);
    css.addEventListener("load", legKapjes);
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
      '<h2 id="kerst-titel" class="kerst__titel"><span class="kerst__kapje">Bestel</span> je brood<br>voor kerst</h2>' +
      '<p class="kerst__intro">Vers zuurdesembrood uit onze eigen bakkerij voor de kerstdagen. ' +
        'Je haalt het op <strong>donderdag 24 december</strong> bij Dees, Korte Tuinstraat 22. Betalen doe je bij het ophalen. Bestellen kan tot en met zondag 20 december.</p>' +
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
          na.textContent = "Bestelnummer " + (body.bestelnummer || "") + ". Je krijgt een bevestiging per mail. Ophalen en betalen op donderdag 24 december bij Dees.";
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
