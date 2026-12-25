(function () {
  "use strict";

  var DATA = window.STAMPA3D;
  var FIL = DATA.filamenti;
  var ACC = DATA.accoppiamenti;

  var $ = function (id) { return document.getElementById(id); };

  function fmt(value, decimals) {
    return Number(value).toFixed(decimals).replace(".", ",");
  }

  // ---------- Tabelle ----------
  function fillSupportTable() {
    var tbody = document.querySelector("#support-table tbody");
    var html = "";
    Object.keys(FIL).forEach(function (key) {
      var f = FIL[key];
      html += "<tr>" +
        "<th scope=\"row\">" + f.nome + "</th>" +
        "<td>" + f.ugello + "</td>" +
        "<td>" + f.piano + "</td>" +
        "<td>" + f.supporto + "</td>" +
        "<td>" + fmt(f.zRange[0], 2) + "–" + fmt(f.zRange[1], 2) + " mm</td>" +
        "<td>" + f.densita + "%</td>" +
        "<td>" + f.angolo + "°</td>" +
        "</tr>";
    });
    tbody.innerHTML = html;
  }

  function fillToleranceTable() {
    var tbody = document.querySelector("#tolerance-table tbody");
    var html = "";
    Object.keys(FIL).forEach(function (key) {
      var f = FIL[key];
      html += "<tr>" +
        "<th scope=\"row\">" + f.nome + "</th>" +
        "<td>" + fmt(f.tolleranze.fisso, 2) + " mm</td>" +
        "<td>" + fmt(f.tolleranze.scorrevole, 2) + " mm</td>" +
        "<td>" + fmt(f.tolleranze.libero, 2) + " mm</td>" +
        "</tr>";
    });
    tbody.innerHTML = html;
  }

  // ---------- Slider ----------
  var slFilament = $("sl-filament");
  var slAngle = $("sl-angle");
  var slZ = $("sl-z");
  var slDensity = $("sl-density");
  var slTemp = $("sl-temp");

  function currentFilament() {
    return FIL[slFilament.value];
  }

  function explainAngle(deg, f, key) {
    if (deg <= 30) {
      return "Sporgenza di " + deg + "°: inclinazione dolce. Non serve supporto. La maggior parte delle stampanti arriva a 45–50° senza problemi.";
    }
    if (deg < 45) {
      return "Sporgenza di " + deg + "°: ancora sotto la soglia tipica di 45°. Di solito si stampa senza supporto; controlla il raffreddamento.";
    }
    if (deg <= 55) {
      return "Sporgenza di " + deg + "°: zona di confine. Con " + f.nome + " la pratica comune parte da circa " + f.angolo + "°. Se la superficie viene irregolare, aggiungi il supporto.";
    }
    return "Sporgenza di " + deg + "°: oltre la soglia di 45–50°. Serve il supporto, salvo ponti corti (fino a circa 30–50 mm con PLA e buon raffreddamento).";
  }

  function explainZ(z, f, key) {
    var s = "Distanza Z di " + fmt(z, 2) + " mm: ";
    if (z < 0.12) {
      return s + "troppo vicina. Il supporto si fonde con il pezzo e staccandolo porti via pezzi di superficie.";
    }
    if (z < 0.19) {
      return s + "vicina. Buon appoggio e distacco delicato. È l'intervallo tipico di ABS/ASA. Poco adatto a PETG, che si attacca facilmente.";
    }
    if (z <= 0.26) {
      return s + "intervallo tipico. Buon equilibrio tra appoggio e distacco. Per " + f.nome + " il valore comune è circa " + fmt(f.zGap, 2) + " mm.";
    }
    if (z <= 0.35) {
      return s + "distacco facile. Le sporgenze però possono cedere o pendere. Adatto a PETG e TPU, che hanno bisogno di più spazio.";
    }
    return s + "troppo lontana. Il supporto appoggia male e la superficie viene ruvida. Riduci il valore.";
  }

  function explainDensity(d, f, key) {
    var s = "Densità " + d + "%. ";
    if (d <= 9) {
      return s + "Molto bassa: si stacca facilmente ma regge poco. Va bene per sporgenze piccole.";
    }
    if (d <= 15) {
      return s + "Intervallo tipico: poco materiale, supporto leggero e distacco facile. È il valore comune per " + f.nome + ".";
    }
    if (d <= 25) {
      return s + "Media: più stabilità per sporgenze grandi o pezzi pesanti, ma si stacca con più fatica.";
    }
    return s + "Alta: superficie più pulita e supporto rigido, però difficile da togliere e lungo da stampare. Usala solo dove serve davvero.";
  }

  function explainTemp(delta, f, key) {
    var s = "Supporto stampato " + delta + " °C più freddo dell'ugello. ";
    if (delta <= 3) {
      return s + "Il filo resta morbido e il supporto si attacca al pezzo. Rischio di segni e distacchi difficili.";
    }
    if (delta <= 8) {
      return s + "Riduzione leggera: buona per ABS/ASA e per pezzi grandi. Con " + f.nome + " la pratica comune è " + f.supporto + ".";
    }
    return s + "Riduzione decisa: il supporto si fonde meno con il pezzo e si stacca meglio. È l'intervallo tipico di " + f.nome + ". Non superare i 15 °C o il supporto non regge.";
  }

  function updateSliders() {
    var f = currentFilament();
    var angle = Number(slAngle.value);
    var z = Number(slZ.value);
    var d = Number(slDensity.value);
    var t = Number(slTemp.value);

    $("out-angle").textContent = angle + "°";
    $("out-z").textContent = fmt(z, 2) + " mm";
    $("out-density").textContent = d + "%";
    $("out-temp").textContent = t + " °C in meno";

    $("ex-angle").textContent = explainAngle(angle, f, slFilament.value);
    $("ex-z").textContent = explainZ(z, f, slFilament.value);
    $("ex-density").textContent = explainDensity(d, f, slFilament.value);
    $("ex-temp").textContent = explainTemp(t, f, slFilament.value);
  }

  function resetSlidersToFilament() {
    var f = currentFilament();
    slAngle.value = f.angolo;
    slZ.value = f.zGap;
    slDensity.value = f.densita;
    slTemp.value = f.tempDelta;
    updateSliders();
  }

  // ---------- Calcolatore ----------
  var calcFilament = $("calc-filament");
  var calcFit = $("calc-fit");

  function calcResult() {
    var f = FIL[calcFilament.value];
    var fit = calcFit.value;
    var tol = f.tolleranze[fit];
    return {
      filamento: f,
      accoppiamento: ACC[fit],
      fitKey: fit,
      valore: tol,
      min: Math.max(0, tol - 0.05),
      max: tol + 0.05
    };
  }

  function updateCalc() {
    var r = calcResult();
    $("calc-value").textContent = fmt(r.valore, 2);
    $("calc-range").textContent =
      "Intervallo tipico: " + fmt(r.min, 2) + "–" + fmt(r.max, 2) + " mm per lato.";
    $("calc-total").textContent =
      "Gioco totale tra le due parti (diametro foro − diametro perno): " + fmt(r.valore * 2, 2) + " mm.";

    var extra = "";
    if (r.fitKey === "fisso") {
      extra = r.filamento.nome === "TPU"
        ? " Il TPU si comprime: il perno entra a forza anche con questo gioco. Aggiungi uno smusso di 0,5 mm sul bordo."
        : " Aggiungi uno smusso di 0,5 mm sul bordo del perno per farlo entrare senza forzare.";
    } else if (r.fitKey === "scorrevole") {
      extra = " Se la parte scorre a fatica, aumenta di 0,05 mm. Se balla, riduci di 0,05 mm.";
    } else {
      extra = " Per un coperchio o una parte che si smonta spesso, questo gioco evita di forzare.";
    }

    $("calc-explain").textContent =
      r.filamento.nome + " con accoppiamento " + r.accoppiamento.nome.toLowerCase() + ": " +
      r.accoppiamento.descrizione + extra;
  }

  // ---------- Copia impostazioni ----------
  function copyText(text, feedbackEl) {
    function done(ok) {
      feedbackEl.textContent = ok
        ? "Copiato negli appunti. Incollalo in note o in chat."
        : "Copia non riuscita. Seleziona il testo a mano.";
      window.clearTimeout(feedbackEl._timer);
      feedbackEl._timer = window.setTimeout(function () {
        feedbackEl.textContent = "";
      }, 3500);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () {
        done(legacyCopy(text));
      });
    } else {
      done(legacyCopy(text));
    }
  }

  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function supportSummary() {
    var f = currentFilament();
    var lines = [
      "Impostazioni supporti — Stampa 3D",
      "Filamento: " + f.nome,
      "Angolo oltre il quale metto il supporto: " + slAngle.value + "°",
      "Distanza Z supporto: " + fmt(slZ.value, 2) + " mm",
      "Densità supporto: " + slDensity.value + "%",
      "Temperatura supporto: " + slTemp.value + " °C in meno dell'ugello",
      "Ugello: " + f.ugello + " · Piano: " + f.piano,
      "Nota: valori tipici; provali sulla tua stampante."
    ];
    return lines.join("\n");
  }

  function calcSummary() {
    var r = calcResult();
    return [
      "Tolleranze — Stampa 3D",
      "Filamento: " + r.filamento.nome,
      "Accoppiamento: " + r.accoppiamento.nome,
      "Distanza consigliata: " + fmt(r.valore, 2) + " mm per lato",
      "Gioco totale: " + fmt(r.valore * 2, 2) + " mm",
      "Intervallo tipico: " + fmt(r.min, 2) + "–" + fmt(r.max, 2) + " mm per lato",
      "Nota: valori tipici; provali sulla tua stampante."
    ].join("\n");
  }

  function provaSummary() {
    var lines = [
      "Tabella di prova tolleranze — Stampa 3D",
      "Filamento di riferimento: " + calcResult().filamento.nome,
      "Perno: 10,0 mm per tutti i fori",
      "Fori:"
    ];
    for (var i = 1; i <= 6; i++) {
      var g = i / 10;
      lines.push("- gioco " + fmt(g, 1) + " mm per lato → foro " + fmt(10 + 2 * g, 1) + " mm");
    }
    lines.push("Segna per ogni foro: B = bloccato, S = scorrevole, L = libero.");
    lines.push("Nota: valori tipici; provali sulla tua stampante.");
    return lines.join("\n");
  }

  // ---------- Ricerca ----------
  var searchInput = $("search");
  var searchClear = $("search-clear");
  var searchCount = $("search-count");
  var emptyMsg = $("empty");

  function clearHighlights() {
    var marks = document.querySelectorAll("mark[data-search-mark]");
    marks.forEach(function (m) {
      var parent = m.parentNode;
      parent.replaceChild(document.createTextNode(m.textContent), m);
      parent.normalize();
    });
  }

  function highlight(root, term) {
    if (!term) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) {
      var n = walker.currentNode;
      if (n.nodeValue.toLowerCase().indexOf(term) !== -1 && n.parentNode.nodeName !== "SCRIPT" && n.parentNode.nodeName !== "STYLE") {
        nodes.push(n);
      }
    }
    nodes.forEach(function (node) {
      var text = node.nodeValue;
      var lower = text.toLowerCase();
      var frag = document.createDocumentFragment();
      var pos = 0;
      var idx;
      while ((idx = lower.indexOf(term, pos)) !== -1) {
        if (idx > pos) frag.appendChild(document.createTextNode(text.slice(pos, idx)));
        var mark = document.createElement("mark");
        mark.setAttribute("data-search-mark", "1");
        mark.textContent = text.slice(idx, idx + term.length);
        frag.appendChild(mark);
        pos = idx + term.length;
      }
      if (pos < text.length) frag.appendChild(document.createTextNode(text.slice(pos)));
      node.parentNode.replaceChild(frag, node);
    });
  }

  function runSearch() {
    var raw = searchInput.value.trim().toLowerCase();
    var terms = raw.split(/\s+/).filter(Boolean);

    clearHighlights();

    var items = document.querySelectorAll(".card, .panel, .table-scroll, .result");
    var visibleCount = 0;

    items.forEach(function (el) {
      if (terms.length === 0) {
        el.classList.remove("hidden-by-search");
        if (el.classList.contains("card")) el.open = false;
        return;
      }
      var text = el.textContent.toLowerCase();
      var match = terms.every(function (t) { return text.indexOf(t) !== -1; });
      el.classList.toggle("hidden-by-search", !match);
      if (match) {
        visibleCount++;
        if (el.classList.contains("card")) el.open = true;
        highlight(el, terms[0]);
      }
    });

    searchClear.hidden = terms.length === 0;
    searchCount.textContent = terms.length === 0
      ? ""
      : visibleCount + " risultat" + (visibleCount === 1 ? "o" : "i");
    emptyMsg.hidden = terms.length === 0 || visibleCount > 0;

    if (terms.length === 0) {
      var first = document.querySelector("#supporti .card");
      if (first) first.open = true;
    }
  }

  // ---------- Stampa e data ----------
  function updatePrintMeta() {
    $("print-filament").textContent = calcResult().filamento.nome;
    var d = new Date();
    $("print-date").textContent = d.toLocaleDateString("it-IT", { day: "2-digit", month: "2-digit", year: "numeric" });
  }

  // ---------- Eventi ----------
  slFilament.addEventListener("change", resetSlidersToFilament);
  [slAngle, slZ, slDensity, slTemp].forEach(function (el) {
    el.addEventListener("input", updateSliders);
  });

  calcFilament.addEventListener("change", function () {
    updateCalc();
    updatePrintMeta();
  });
  calcFit.addEventListener("change", updateCalc);

  $("btn-reset").addEventListener("click", resetSlidersToFilament);
  $("btn-copy-support").addEventListener("click", function () {
    copyText(supportSummary(), $("fb-support"));
  });
  $("btn-copy-calc").addEventListener("click", function () {
    copyText(calcSummary(), $("fb-calc"));
  });
  $("btn-copy-prova").addEventListener("click", function () {
    copyText(provaSummary(), $("fb-prova"));
  });
  $("btn-print").addEventListener("click", function () {
    updatePrintMeta();
    window.print();
  });

  var searchTimer = null;
  searchInput.addEventListener("input", function () {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(runSearch, 120);
  });
  searchClear.addEventListener("click", function () {
    searchInput.value = "";
    runSearch();
    searchInput.focus();
  });

  // ---------- Avvio ----------
  fillSupportTable();
  fillToleranceTable();
  resetSlidersToFilament();
  updateCalc();
  updatePrintMeta();
})();
