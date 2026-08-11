/* ==========================================================================
   Continental Stone & Slab Co. — Shared Script
   Mobile nav, animated stat counters, inventory filtering, form validation
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  initNav();
  initStatCounters();
  initInventoryFilters();
  initQuoteForm();
  initContactForm();
  document.getElementById("year") && (document.getElementById("year").textContent = new Date().getFullYear());
});

/* ----------------------------- Mobile nav toggle ----------------------------- */
function initNav() {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".main-nav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", function () {
    var isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });

  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* ----------------------------- Animated stat counters ----------------------------- */
function initStatCounters() {
  var counters = document.querySelectorAll("[data-count]");
  if (!counters.length) return;

  var animated = new WeakSet();

  function animateCounter(el) {
    if (animated.has(el)) return;
    animated.add(el);
    var target = parseFloat(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    var decimals = el.getAttribute("data-decimals") ? parseInt(el.getAttribute("data-decimals"), 10) : 0;
    var duration = 1400;
    var start = null;

    function step(timestamp) {
      if (!start) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = target * eased;
      el.textContent = value.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + suffix;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = target.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + suffix;
      }
    }
    window.requestAnimationFrame(step);
  }

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) animateCounter(entry.target);
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach(function (el) { observer.observe(el); });
  } else {
    counters.forEach(animateCounter);
  }
}

/* ----------------------------- Inventory filtering ----------------------------- */
function initInventoryFilters() {
  var grid = document.getElementById("slab-grid");
  if (!grid) return;

  var cards = Array.prototype.slice.call(grid.querySelectorAll(".slab-card"));
  var stoneSelect = document.getElementById("filter-stone");
  var colorSelect = document.getElementById("filter-color");
  var thicknessSelect = document.getElementById("filter-thickness");
  var finishSelect = document.getElementById("filter-finish");
  var searchInput = document.getElementById("filter-search");
  var resetBtn = document.getElementById("filter-reset");
  var resultCount = document.getElementById("result-count");
  var noResults = document.getElementById("no-results");

  function applyFilters() {
    var stoneVal = stoneSelect ? stoneSelect.value : "all";
    var colorVal = colorSelect ? colorSelect.value : "all";
    var thickVal = thicknessSelect ? thicknessSelect.value : "all";
    var finishVal = finishSelect ? finishSelect.value : "all";
    var searchVal = searchInput ? searchInput.value.trim().toLowerCase() : "";

    var visibleCount = 0;

    cards.forEach(function (card) {
      var matchesStone = stoneVal === "all" || card.dataset.stone === stoneVal;
      var matchesColor = colorVal === "all" || card.dataset.color === colorVal;
      var matchesThick = thickVal === "all" || card.dataset.thickness === thickVal;
      var matchesFinish = finishVal === "all" || card.dataset.finish === finishVal;
      var matchesSearch = !searchVal || card.dataset.name.toLowerCase().indexOf(searchVal) !== -1;

      var isMatch = matchesStone && matchesColor && matchesThick && matchesFinish && matchesSearch;
      card.style.display = isMatch ? "" : "none";
      if (isMatch) visibleCount++;
    });

    if (resultCount) {
      resultCount.querySelector("strong").textContent = visibleCount;
    }
    if (noResults) {
      noResults.classList.toggle("visible", visibleCount === 0);
    }
  }

  [stoneSelect, colorSelect, thicknessSelect, finishSelect].forEach(function (el) {
    if (el) el.addEventListener("change", applyFilters);
  });
  if (searchInput) searchInput.addEventListener("input", applyFilters);
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      [stoneSelect, colorSelect, thicknessSelect, finishSelect].forEach(function (el) {
        if (el) el.value = "all";
      });
      if (searchInput) searchInput.value = "";
      applyFilters();
    });
  }

  applyFilters();
}

/* ----------------------------- Trade / bulk quote form (contact page) ----------------------------- */
function initQuoteForm() {
  var form = document.getElementById("quote-form");
  if (!form) return;

  var successPanel = document.getElementById("quote-success");

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validateForm(form)) return;

    var submitBtn = form.querySelector('button[type="submit"]');
    var originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting...";

    setTimeout(function () {
      form.style.display = "none";
      if (successPanel) {
        successPanel.classList.add("visible");
        var nameField = form.querySelector('[name="company"]');
        var nameSpan = document.getElementById("success-company");
        if (nameSpan && nameField) nameSpan.textContent = nameField.value;
        successPanel.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }, 900);
  });

  form.addEventListener("input", function (e) {
    var field = e.target.closest(".field");
    if (field && field.classList.contains("invalid")) {
      validateField(field.querySelector("input, select, textarea"));
    }
  });
}

/* ----------------------------- Simple newsletter/contact style form fallback ----------------------------- */
function initContactForm() {
  var form = document.getElementById("simple-contact-form");
  if (!form) return;
  var successPanel = document.getElementById("simple-contact-success");

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validateForm(form)) return;
    form.style.display = "none";
    if (successPanel) successPanel.classList.add("visible");
  });
}

/* ----------------------------- Validation helpers ----------------------------- */
function validateForm(form) {
  var fields = form.querySelectorAll(".field[data-required] input, .field[data-required] select, .field[data-required] textarea");
  var valid = true;
  fields.forEach(function (input) {
    if (!validateField(input)) valid = false;
  });
  return valid;
}

function validateField(input) {
  if (!input) return true;
  var field = input.closest(".field");
  var value = input.value.trim();
  var isValid = true;

  if (input.hasAttribute("required") && !value) {
    isValid = false;
  } else if (input.type === "email" && value) {
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    isValid = emailPattern.test(value);
  } else if (input.type === "tel" && value) {
    var telPattern = /^[0-9()+\-.\s]{7,}$/;
    isValid = telPattern.test(value);
  }

  if (field) {
    field.classList.toggle("invalid", !isValid);
  }
  return isValid;
}
