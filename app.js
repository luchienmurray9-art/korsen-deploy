(function () {
  "use strict";

  var CONTACT = "hello@korsen.co.za";

  var LOTS = {
    grapefruit: {
      id: "grapefruit",
      tab: "Lot A · Grapefruit",
      commodity: "Citrus · Star Ruby Grapefruit",
      puc: "D1842",
      packhouse: "PHC WC-18",
      lab: "Hearshaw & Kinnes",
      coa: "HK-2026-18421",
      marketHint: "Intended: EU supermarket programme",
      residues: [
        { active: "Triclopyr", result: "0.04", unit: "mg/kg", note: "EU grapefruit MRL 0.10 to 5 Jan 2027 · 0.01 from 6 Jan 2027" },
        { active: "Imazalil", result: "1.40", unit: "mg/kg", note: "EU grapefruit MRL 4.0" },
        { active: "Pyrimethanil", result: "0.42", unit: "mg/kg", note: "EU MRL 8.0" }
      ],
      matrix: [
        { name: "EU legal (to 5 Jan 2027)", status: "pass" },
        { name: "EU legal (from 6 Jan 2027)", status: "fail" },
        { name: "Great Britain", status: "pass" },
        { name: "Canada", status: "pass" },
        { name: "United States", status: "pass" },
        { name: "China", status: "pass" },
        { name: "UAE / Middle East", status: "pass" },
        { name: "Aldi EU secondary spec", status: "fail" },
        { name: "Lidl EU secondary spec", status: "fail" },
        { name: "Tesco GB secondary spec", status: "pass" },
        { name: "Edeka secondary spec", status: "fail" }
      ],
      hold: true,
      holdTitle: "Paltrack-ready hold flag · EU-bound pallets",
      holdBody: "Triclopyr 0.04 mg/kg is inside the EU grapefruit MRL of 0.10 mg/kg until 5 January 2027 and fails EU Reg. 2026/1314 from 6 January 2027 (0.01 mg/kg). Flag EU supermarket lots for a hold decision before container loading.",
      reroute: "Residue-eligible candidate destinations ranked: Great Britain, Canada, UAE / Middle East, China, United States. Phytosanitary protocols, import permits, and buyer specs still apply."
    },
    mandarin: {
      id: "mandarin",
      tab: "Lot B · Soft Citrus",
      commodity: "Citrus · Soft Citrus / Mandarins",
      puc: "D2207",
      packhouse: "PHC EC-07",
      lab: "Eurofins",
      coa: "EF-ZA-99214",
      marketHint: "Intended: Aldi EU programme",
      residues: [
        { active: "Imazalil", result: "2.80", unit: "mg/kg", note: "EU mandarin MRL 5.0 · Aldi cap 2.50 · Lidl cap 1.67" },
        { active: "Pyrimethanil", result: "1.10", unit: "mg/kg", note: "EU MRL 8.0" },
        { active: "Fludioxonil", result: "0.80", unit: "mg/kg", note: "EU MRL 10" }
      ],
      matrix: [
        { name: "EU legal MRL", status: "pass" },
        { name: "Great Britain", status: "pass" },
        { name: "United States", status: "pass" },
        { name: "China", status: "pass" },
        { name: "UAE / Middle East", status: "pass" },
        { name: "Aldi EU 50% MRL cap", status: "fail" },
        { name: "Lidl EU 33.3% MRL cap", status: "fail" },
        { name: "Tesco GB secondary spec", status: "pass" },
        { name: "Edeka secondary spec", status: "fail" },
        { name: "Sainsbury's spec", status: "pass" }
      ],
      hold: true,
      holdTitle: "Paltrack-ready hold flag · Aldi / Lidl / Edeka programmes",
      holdBody: "Imazalil 2.80 mg/kg is inside the legal EU MRL of 5.0 mg/kg for soft citrus / mandarins and outside the illustrative Aldi EU 50% cap (2.50 mg/kg) and Lidl EU 33.3% cap (1.67 mg/kg). A result inside the legal MRL can still fail a contracted retailer spec.",
      reroute: "Residue-eligible candidate programmes on this sample: Tesco GB, Sainsbury's, GB wholesale, UAE / Middle East, China, or US, where 2.80 mg/kg imazalil is within the illustrative tables. Commercial and phytosanitary access is not guaranteed."
    },
    grape: {
      id: "grape",
      tab: "Lot C · Table Grapes",
      commodity: "Table Grapes · Crimson Seedless",
      puc: "D0911",
      packhouse: "PHC NC-03",
      lab: "Mérieux NutriSciences",
      coa: "MX-CT-44108",
      marketHint: "Intended: EU + GB retail",
      residues: [
        { active: "Fludioxonil", result: "0.18", unit: "mg/kg", note: "Within EU / GB / buyer caps" },
        { active: "Boscalid", result: "0.22", unit: "mg/kg", note: "Within EU / GB / buyer caps" },
        { active: "Pyrimethanil", result: "0.09", unit: "mg/kg", note: "Within EU / GB / buyer caps" }
      ],
      matrix: [
        { name: "EU legal MRL", status: "pass" },
        { name: "EU 2027 watchlist", status: "pass" },
        { name: "Great Britain", status: "pass" },
        { name: "United States", status: "pass" },
        { name: "China", status: "pass" },
        { name: "UAE / Middle East", status: "pass" },
        { name: "Aldi EU secondary spec", status: "pass" },
        { name: "Lidl EU secondary spec", status: "pass" },
        { name: "Tesco GB secondary spec", status: "pass" },
        { name: "Edeka secondary spec", status: "pass" }
      ],
      hold: false,
      holdTitle: "Paltrack-ready release flag · enabled programmes on this sample",
      holdBody: "No legal MRL or contracted supermarket-spec breach on this sample COA. The desk can consider palletisation. Final loading remains with the exporter’s Technical Manager.",
      reroute: "No residue reroute indicated on this sample. An audit pack can travel with PhytClean and PPECB eCert documents."
    }
  };

  var currentLot = "grapefruit";
  var modalMode = "risk";
  var lastFocus = null;
  var submitInFlight = false;
  var pendingMode = null;
  var storedOutcomes = { risk: null, pilot: null };
  var outcomeVisible = false;
  var PILOT_NOTES =
    "Requesting the 60-Day Founding Pilot (R25,000 once-off for 60 days). Scope: 1 packhouse, up to 10 grower PUCs, up to 30 lots. Please confirm start date and the Day-45 Rands Protected ROI Scorecard.";

  function $(id) {
    return document.getElementById(id);
  }

  function badge(status) {
    var cls = status === "pass" ? "badge-pass" : "badge-fail";
    var label = status === "pass" ? "Within rule" : "Flagged";
    return '<span class="badge ' + cls + '">' + label + "</span>";
  }

  function renderLot(id) {
    var lot = LOTS[id];
    if (!lot) return;
    currentLot = id;

    document.querySelectorAll(".lot-tab").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-lot") === id ? "true" : "false");
    });

    $("coa-commodity").textContent = lot.commodity;
    $("coa-puc").textContent = lot.puc;
    $("coa-packhouse").textContent = lot.packhouse;
    $("coa-lab").textContent = lot.lab;
    $("coa-id").textContent = lot.coa;
    $("coa-market").textContent = lot.marketHint;

    $("residue-body").innerHTML = lot.residues
      .map(function (row) {
        return (
          "<tr><td>" +
          row.active +
          '</td><td class="mono">' +
          row.result +
          " " +
          row.unit +
          "</td><td>" +
          row.note +
          "</td></tr>"
        );
      })
      .join("");

    $("matrix").innerHTML = lot.matrix
      .map(function (item) {
        return (
          '<div class="matrix-item"><span>' +
          item.name +
          "</span>" +
          badge(item.status) +
          "</div>"
        );
      })
      .join("");

    var banner = $("hold-banner");
    banner.className = "hold-banner " + (lot.hold ? "hold" : "release");
    banner.innerHTML = "<strong>" + lot.holdTitle + "</strong>" + lot.holdBody;
    $("reroute").textContent = lot.reroute;
    $("demo-status").textContent = lot.tab + " screening matrix updated.";
  }

  function openNav(open) {
    var nav = $("site-nav");
    var toggle = $("nav-toggle");
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function setModalCopy(mode) {
    modalMode = mode === "pilot" ? "pilot" : "risk";
    var pilot = modalMode === "pilot";
    $("modal-title").textContent = pilot
      ? "R25K 60-Day Founding Pilot"
      : "Free 20-COA Risk Check";
    $("modal-lede").textContent = pilot
      ? "The R25,000 once-off founding pilot covers 1 packhouse, up to 10 grower PUCs, and up to 30 lots for 60 days. The pilot fee is 100% credited toward an annual subscription upon conversion within 60 days. Setup includes sample COA calibration and rule verification before operational use. Submits directly to hello@korsen.co.za."
      : "Send 20 recent ISO 17025 COAs after this brief. The Free 20-COA Risk Check screens current EU/UK MRLs, 2027 EU rule changes where applicable, and contracted retailer caps, then returns a risk matrix and a 1-page ZAR exposure summary within 24 hours. Submits directly to hello@korsen.co.za.";
    $("field-intent").value = pilot ? "R25K 60-Day Founding Pilot" : "Free 20-COA Risk Check";
    $("intake-role").placeholder = pilot
      ? "MD, CFO, export manager, packhouse GM"
      : "Export manager, QC, packhouse GM";
    $("intake-notes").placeholder = pilot
      ? "Packhouse code, PUC count, labs, Paltrack in use, preferred start date"
      : "Paltrack in use, labs, number of PUCs, COA count";
    $("intake-notes").value = pilot ? PILOT_NOTES : "";
    $("modal-success-copy").textContent = pilot
      ? "Your pilot request was submitted directly to hello@korsen.co.za. We will follow up from that inbox."
      : "Your brief was submitted directly to hello@korsen.co.za. After this, email 20 recent ISO 17025 COAs to the same inbox.";
    setFormStatus("", "");
    setSubmitting(false);
    showSuccess(false);
  }

  function setFormStatus(message, kind) {
    var status = $("form-status");
    status.textContent = message;
    status.classList.toggle("is-error", kind === "error");
    status.classList.toggle("is-loading", kind === "loading");
  }

  function setSubmitting(isSubmitting) {
    var button = $("intake-submit");
    button.disabled = isSubmitting;
    button.textContent = isSubmitting ? "Sending…" : "Submit request";
    $("intake-form").setAttribute("aria-busy", isSubmitting ? "true" : "false");
  }

  function showSuccess(show) {
    $("intake-form").hidden = show;
    $("modal-success").hidden = !show;
  }

  function restoreValues(values) {
    $("field-intent").value = values.intent;
    $("intake-name").value = values.name;
    $("intake-role").value = values.role;
    $("intake-org").value = values.org;
    $("intake-email").value = values.email;
    $("intake-phone").value = values.phone;
    $("intake-commodity").value = values.commodity;
    $("intake-markets").value = values.markets;
    $("intake-notes").value = values.notes;
    $("intake-hp").value = values.hp || "";
  }

  function presentOutcome(outcome) {
    $("intake-form").reset();
    setModalCopy(outcome.mode);
    if (outcome.values) restoreValues(outcome.values);
    outcomeVisible = true;
    if (outcome.ok) {
      setFormStatus("", "");
      showSuccess(true);
      $("modal-success-close").focus({ preventScroll: true });
      return;
    }
    showSuccess(false);
    setSubmitting(false);
    setFormStatus(outcome.error, "error");
    $("intake-name").focus({ preventScroll: true });
  }

  function otherSendMessage() {
    var label = pendingMode === "pilot" ? "founding pilot" : "Free 20-COA Risk Check";
    return "The " + label + " request is still sending. You can submit this one when it finishes.";
  }

  function openModal(mode) {
    var requested = mode === "pilot" ? "pilot" : "risk";
    lastFocus = document.activeElement;
    $("modal-backdrop").classList.add("open");
    $("modal-backdrop").setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    var fields = $("intake-form").querySelector(".form-grid");
    if (fields) fields.scrollTop = 0;
    $("modal-backdrop").scrollTop = 0;

    if (submitInFlight && pendingMode === requested) {
      $("intake-form").reset();
      setModalCopy(requested);
      setSubmitting(true);
      setFormStatus("Finishing the previous send…", "loading");
      $("modal-close").focus({ preventScroll: true });
      return;
    }

    if (storedOutcomes[requested]) {
      var outcome = storedOutcomes[requested];
      storedOutcomes[requested] = null;
      presentOutcome(outcome);
      return;
    }

    $("intake-form").reset();
    setModalCopy(requested);
    outcomeVisible = false;
    if (submitInFlight) {
      setSubmitting(true);
      setFormStatus(otherSendMessage(), "loading");
      $("modal-close").focus({ preventScroll: true });
      return;
    }
    $("intake-name").focus({ preventScroll: true });
  }

  function closeModal() {
    outcomeVisible = false;
    $("modal-backdrop").classList.remove("open");
    $("modal-backdrop").setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function formValues() {
    return {
      intent: $("field-intent").value,
      name: $("intake-name").value.trim(),
      role: $("intake-role").value.trim(),
      org: $("intake-org").value.trim(),
      email: $("intake-email").value.trim(),
      phone: $("intake-phone").value.trim(),
      commodity: $("intake-commodity").value,
      markets: $("intake-markets").value.trim(),
      notes: $("intake-notes").value.trim(),
      lot: LOTS[currentLot].tab,
      hp: $("intake-hp").value.trim()
    };
  }

  function validate(values) {
    if (!values.name || !values.org || !values.email) {
      return "Name, packhouse or export desk, and email are required.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      return "Enter a valid work email.";
    }
    return "";
  }

  function submitIntake() {
    var values = formValues();
    var error = validate(values);
    if (error) {
      setFormStatus(error, "error");
      return;
    }

    if (submitInFlight) {
      setSubmitting(true);
      setFormStatus(otherSendMessage(), "loading");
      return;
    }

    var sentMode = modalMode;
    var sentValues = values;
    submitInFlight = true;
    pendingMode = sentMode;
    storedOutcomes[sentMode] = null;
    outcomeVisible = false;
    setSubmitting(true);
    setFormStatus("Sending your request…", "loading");

    fetch("/api/risk-check", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(values)
    })
      .then(function (response) {
        return response.json().then(
          function (body) {
            return { response: response, body: body };
          },
          function () {
            return { response: response, body: null };
          }
        );
      })
      .then(function (result) {
        if (result.response.ok && result.body && result.body.ok === true) {
          return { ok: true };
        }
        return {
          ok: false,
          error:
            (result.body && result.body.error) ||
            "Could not send your request. Please try again or email " + CONTACT + "."
        };
      })
      .catch(function () {
        return {
          ok: false,
          error: "Could not send your request. Please try again or email " + CONTACT + "."
        };
      })
      .then(function (outcome) {
        outcome.mode = sentMode;
        outcome.values = sentValues;
        submitInFlight = false;
        pendingMode = null;
        var sameOpenModal =
          $("modal-backdrop").classList.contains("open") && modalMode === sentMode;
        if (sameOpenModal) {
          presentOutcome(outcome);
          return;
        }
        storedOutcomes[sentMode] = outcome;
        if ($("modal-backdrop").classList.contains("open") && !$("modal-success").hidden) return;
        if ($("modal-backdrop").classList.contains("open")) {
          setSubmitting(false);
          setFormStatus("", "");
        }
      });
  }

  document.querySelectorAll(".lot-tab").forEach(function (btn) {
    btn.addEventListener("click", function () {
      renderLot(btn.getAttribute("data-lot"));
    });
  });

  document.querySelectorAll("[data-open-modal]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openNav(false);
      openModal(btn.getAttribute("data-open-modal"));
    });
  });

  $("nav-toggle").addEventListener("click", function () {
    openNav(!$("site-nav").classList.contains("open"));
  });

  $("site-nav").querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      openNav(false);
    });
  });

  $("modal-close").addEventListener("click", closeModal);
  $("modal-success-close").addEventListener("click", closeModal);
  $("modal-backdrop").addEventListener("click", function (event) {
    if (event.target === $("modal-backdrop")) closeModal();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if ($("modal-backdrop").classList.contains("open")) closeModal();
      openNav(false);
    }
  });

  $("intake-form").addEventListener("submit", function (event) {
    event.preventDefault();
    submitIntake();
  });

  renderLot("grapefruit");
})();
