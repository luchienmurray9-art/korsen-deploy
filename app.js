(function () {
  "use strict";

  var CONTACT = "hello@korsen.co.za";

  var LOTS = {
    grapefruit: {
      id: "grapefruit",
      tab: "Lot A · Grapefruit",
      commodity: "Citrus · Star Ruby grapefruit",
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
      holdTitle: "Paltrack hold · EU-bound pallets",
      holdBody: "Triclopyr 0.04 mg/kg is inside the EU grapefruit MRL of 0.10 mg/kg until 5 January 2027 and fails EU Reg 2026/1314 from 6 January 2027 (0.01 mg/kg). Hold EU supermarket lots before container loading.",
      reroute: "Compliant alternative destinations ranked: Great Britain, Canada, UAE / Middle East, China, United States."
    },
    mandarin: {
      id: "mandarin",
      tab: "Lot B · Soft citrus",
      commodity: "Citrus · Soft citrus / mandarins",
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
      holdTitle: "Paltrack hold · Aldi / Lidl / Edeka programmes",
      holdBody: "Imazalil 2.80 mg/kg is inside the legal EU MRL of 5.0 mg/kg for soft citrus / mandarins and outside Aldi EU's 50% cap (2.50 mg/kg) and Lidl EU's 33.3% cap (1.67 mg/kg). Legal clearance is not buyer clearance.",
      reroute: "Keep fruit moving on Tesco GB, Sainsbury's, GB wholesale, UAE / Middle East, China, or US programmes that accept 2.80 mg/kg imazalil."
    },
    grape: {
      id: "grape",
      tab: "Lot C · Table grapes",
      commodity: "Table grapes · Crimson Seedless",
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
      holdTitle: "Paltrack release · all enabled programmes",
      holdBody: "No legal MRL or supermarket secondary-spec breach on this sample COA. Lot remains eligible for palletisation and container loading.",
      reroute: "No reroute required. Audit pack can travel with PhytClean and PPECB eCert documents."
    }
  };

  var currentLot = "grapefruit";
  var modalMode = "risk";
  var lastFocus = null;

  function $(id) {
    return document.getElementById(id);
  }

  function badge(status) {
    var cls = status === "pass" ? "badge-pass" : "badge-fail";
    var label = status === "pass" ? "Clear" : "Blocked";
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
    $("live-status").textContent = lot.tab + " clearance matrix updated.";
  }

  function openNav(open) {
    var nav = $("site-nav");
    var toggle = $("nav-toggle");
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function setModalCopy(mode) {
    modalMode = mode;
    var risk = mode === "risk";
    $("modal-title").textContent = risk
      ? "Free 2027 MRL Risk Check"
      : "Book a 15-Min Packhouse Demo";
    $("modal-lede").textContent = risk
      ? "Send 20 recent ISO 17025 COAs after this brief. ResidueGate returns a 2027 EU/UK and supermarket-spec risk matrix within 24 hours. This form prepares an email — nothing is stored on this site."
      : "Tell us the packhouse, commodities, and Paltrack setup. We will confirm a 15-minute walkthrough. This form prepares an email — nothing is stored on this site.";
    $("field-intent").value = risk ? "2027 MRL Risk Check" : "Packhouse Demo";
    $("brief-box").classList.remove("show");
    $("form-status").textContent = "";
  }

  function openModal(mode) {
    lastFocus = document.activeElement;
    $("intake-form").reset();
    setModalCopy(mode);
    $("modal-backdrop").classList.add("open");
    $("modal-backdrop").setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    $("intake-form").scrollTop = 0;
    $("intake-name").focus({ preventScroll: true });
  }

  function closeModal() {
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
      lot: LOTS[currentLot].tab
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

  function buildBrief(values) {
    return [
      "ResidueGate intake — " + values.intent,
      "",
      "Name: " + values.name,
      "Role: " + (values.role || "—"),
      "Packhouse / export desk: " + values.org,
      "Email: " + values.email,
      "Phone: " + (values.phone || "—"),
      "Commodity: " + values.commodity,
      "Target markets / retailers: " + (values.markets || "—"),
      "Sample lot viewed: " + values.lot,
      "Notes: " + (values.notes || "—"),
      "",
      modalMode === "risk"
        ? "Please run the free 2027 MRL Risk Check on 20 recent COAs (24-hour turnaround)."
        : "Please book a 15-minute packhouse demo."
    ].join("\n");
  }

  function prepareBrief() {
    var values = formValues();
    var error = validate(values);
    if (error) {
      $("form-status").textContent = error;
      $("form-status").style.color = "#9a3b24";
      return null;
    }
    var brief = buildBrief(values);
    $("brief-text").textContent = brief;
    $("brief-box").classList.add("show");
    $("form-status").style.color = "";
    $("form-status").textContent = "Brief ready. Open your email client or copy the brief.";
    return { values: values, brief: brief };
  }

  function openMail() {
    var prepared = prepareBrief();
    if (!prepared) return;
    var subject = encodeURIComponent("ResidueGate — " + prepared.values.intent + " — " + prepared.values.org);
    var body = encodeURIComponent(prepared.brief);
    window.location.href = "mailto:" + CONTACT + "?subject=" + subject + "&body=" + body;
  }

  function copyBrief() {
    var prepared = prepareBrief();
    if (!prepared) return;
    var text = "To: " + CONTACT + "\n\n" + prepared.brief;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () {
          $("form-status").textContent = "Brief copied. Paste it into email to " + CONTACT + ".";
        },
        function () {
          $("form-status").textContent = "Copy failed. Select the brief text and copy manually.";
        }
      );
    } else {
      $("form-status").textContent = "Select the brief text and copy it into email to " + CONTACT + ".";
    }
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
    openMail();
  });

  $("copy-brief").addEventListener("click", copyBrief);
  $("prepare-brief").addEventListener("click", prepareBrief);

  renderLot("grapefruit");
})();
