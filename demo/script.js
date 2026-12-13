/* قالب موقع تعريفي عربي — سلوك الواجهة
   قائمة موبايل، رابط نشط، أسئلة شائعة، فلترة أعمال، والتحقق من نموذج التواصل */
(function () {
  "use strict";

  /* ---------- التحقق من نموذج التواصل (دالة نقية قابلة للاختبار) ---------- */
  var LIMITS = { nameMin: 2, nameMax: 60, emailMax: 100, msgMin: 10, msgMax: 1000 };

  function validateContact(values) {
    var errors = {};
    var name = (values.name || "").trim();
    var email = (values.email || "").trim();
    var phone = (values.phone || "").replace(/[\s-]/g, "");
    var subject = (values.subject || "").trim();
    var message = (values.message || "").trim();

    if (!name) errors.name = "من فضلك اكتب الاسم.";
    else if (name.length < LIMITS.nameMin) errors.name = "الاسم قصير جدًا، اكتب الاسم كاملًا.";
    else if (name.length > LIMITS.nameMax) errors.name = "الاسم طويل جدًا، الحد الأقصى " + LIMITS.nameMax + " حرفًا.";

    if (!email) errors.email = "من فضلك اكتب البريد الإلكتروني.";
    else if (email.length > LIMITS.emailMax) errors.email = "البريد الإلكتروني طويل جدًا.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = "صيغة البريد الإلكتروني غير صحيحة، مثال: name@example.com";

    if (!phone) errors.phone = "من فضلك اكتب رقم الهاتف.";
    else if (!/^\+?\d{7,15}$/.test(phone)) errors.phone = "رقم الهاتف غير صحيح، اكتبه بالأرقام فقط من ٧ إلى ١٥ رقمًا.";

    if (!subject) errors.subject = "من فضلك اختر موضوع الرسالة.";

    if (!message) errors.message = "من فضلك اكتب نص الرسالة.";
    else if (message.length < LIMITS.msgMin) errors.message = "الرسالة قصيرة جدًا، اكتب " + LIMITS.msgMin + " أحرف على الأقل.";
    else if (message.length > LIMITS.msgMax) errors.message = "الرسالة طويلة جدًا، الحد الأقصى " + LIMITS.msgMax + " حرف.";

    return errors;
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { validateContact: validateContact, LIMITS: LIMITS };
  }
  if (typeof document === "undefined") return;

  /* ---------- قائمة الموبايل ---------- */
  var menuBtn = document.querySelector(".menu-btn");
  var mainNav = document.querySelector("nav.main");
  if (menuBtn && mainNav) {
    menuBtn.addEventListener("click", function () {
      var open = mainNav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.innerHTML = open ? '<svg viewBox="0 0 24 24" width="1.5em" height="1.5em" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>' : '<svg viewBox="0 0 24 24" width="1.5em" height="1.5em" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    });
  }

  /* ---------- تمييز رابط الصفحة الحالية ---------- */
  var page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  document.querySelectorAll("nav.main a").forEach(function (link) {
    if ((link.getAttribute("href") || "").toLowerCase() === page) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });

  /* ---------- سنة التذييل ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- الأسئلة الشائعة ---------- */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var btn = item.querySelector(".faq-q");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var open = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  /* ---------- فلترة صفحة الأعمال ---------- */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var projects = document.querySelectorAll(".project");
  var emptyNote = document.querySelector(".empty-note");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      var wanted = btn.getAttribute("data-filter");
      var visible = 0;
      projects.forEach(function (card) {
        var show = wanted === "all" || card.getAttribute("data-category") === wanted;
        card.classList.toggle("hidden", !show);
        if (show) visible++;
      });
      if (emptyNote) emptyNote.classList.toggle("show", visible === 0);
    });
  });

  /* ---------- نموذج التواصل ---------- */
  var form = document.querySelector("form.contact");
  if (form) {
    var fields = ["name", "email", "phone", "subject", "message"];
    var counter = form.querySelector("[data-counter]");
    var messageInput = form.elements.message;

    function showErrors(errors) {
      var firstBad = null;
      fields.forEach(function (field) {
        var input = form.elements[field];
        var errorEl = form.querySelector('[data-error-for="' + field + '"]');
        if (errors[field]) {
          input.setAttribute("aria-invalid", "true");
          if (errorEl) { errorEl.textContent = errors[field]; errorEl.classList.add("show"); }
          if (!firstBad) firstBad = input;
        } else {
          input.removeAttribute("aria-invalid");
          if (errorEl) { errorEl.textContent = ""; errorEl.classList.remove("show"); }
        }
      });
      return firstBad;
    }

    if (messageInput && counter) {
      messageInput.addEventListener("input", function () {
        counter.textContent = messageInput.value.trim().length + " / " + LIMITS.msgMax;
      });
    }

    fields.forEach(function (field) {
      form.elements[field].addEventListener("input", function () {
        var errorEl = form.querySelector('[data-error-for="' + field + '"]');
        form.elements[field].removeAttribute("aria-invalid");
        if (errorEl) errorEl.classList.remove("show");
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault(); /* قالب تجريبي: لا تُرسل أي بيانات لأي مكان */
      var values = {};
      fields.forEach(function (field) { values[field] = form.elements[field].value; });
      var errors = validateContact(values);
      var firstBad = showErrors(errors);
      var success = form.querySelector(".form-success");
      if (firstBad) {
        if (success) success.classList.remove("show");
        firstBad.focus();
        return;
      }
      if (success) {
        success.textContent = "شكرًا يا " + values.name.trim() + "، تم استلام رسالتك التجريبية بنجاح. هذا قالب عرض، ولم تُرسل البيانات إلى أي جهة.";
        success.classList.add("show");
      }
      form.reset();
      if (counter) counter.textContent = "0 / " + LIMITS.msgMax;
    });
  }
})();
