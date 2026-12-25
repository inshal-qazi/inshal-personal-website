(function () {
  "use strict";

  const CONTACT_EMAIL = "muhammadinshaloffical@gmail.com";

  // Dynamic footer year
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Mobile navigation toggle
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");

  function setMenuOpen(isOpen) {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );
    navMenu.classList.toggle("is-open", isOpen);
    document.body.classList.toggle("nav-open", isOpen);
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", function () {
      const currentlyOpen = navToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!currentlyOpen);
    });

    navMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (
        event.key === "Escape" &&
        navToggle.getAttribute("aria-expanded") === "true"
      ) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (
        navToggle.getAttribute("aria-expanded") === "true" &&
        !navMenu.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  // Package CTA -> preselect service in inquiry form and scroll to contact
  const serviceSelect = document.getElementById("service");
  const budgetSelect = document.getElementById("budget");
  const selectedBanner = document.getElementById("selected-package-banner");
  const selectedBannerText = document.getElementById("selected-package-name");
  const fullNameInput = document.getElementById("full-name");

  const packageBudgetDefaults = {
    "Interactive Dashboard Creation": "$100–$150",
    "Business Data Analysis": "$150–$250",
    "Comprehensive Business Performance Analysis": "$500+",
    "Monthly Analytics Partner": "Monthly analytics support"
  };

  function preselectService(serviceName) {
    if (!serviceSelect || !serviceName) return;

    const matchingOption = Array.from(serviceSelect.options).find(function (opt) {
      return opt.value === serviceName;
    });

    if (matchingOption) {
      serviceSelect.value = serviceName;
      clearFieldError(serviceSelect);
    }

    if (budgetSelect && !budgetSelect.value && packageBudgetDefaults[serviceName]) {
      budgetSelect.value = packageBudgetDefaults[serviceName];
    }

    if (selectedBanner && selectedBannerText) {
      selectedBannerText.textContent = serviceName;
      selectedBanner.hidden = false;
    }

    // Focus the first form input smoothly after scroll
    if (fullNameInput) {
      window.setTimeout(function () {
        fullNameInput.focus({ preventScroll: true });
      }, 450);
    }
  }

  document.querySelectorAll("[data-select-service]").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      const chosen = trigger.getAttribute("data-select-service");
      preselectService(chosen);
    });
  });

  if (serviceSelect) {
    serviceSelect.addEventListener("change", function () {
      if (selectedBanner && selectedBannerText) {
        if (serviceSelect.value) {
          selectedBannerText.textContent = serviceSelect.value;
          selectedBanner.hidden = false;
        } else {
          selectedBanner.hidden = true;
        }
      }
    });
  }

  // Accessible FAQ Accordion
  const faqTriggers = document.querySelectorAll(".faq-trigger");
  faqTriggers.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      const panelId = btn.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;

      // Collapse other open items for clean single-focus reading
      faqTriggers.forEach(function (otherBtn) {
        if (otherBtn !== btn) {
          otherBtn.setAttribute("aria-expanded", "false");
          const otherId = otherBtn.getAttribute("aria-controls");
          const otherPanel = otherId ? document.getElementById(otherId) : null;
          if (otherPanel) otherPanel.hidden = true;
        }
      });

      btn.setAttribute("aria-expanded", String(!expanded));
      if (panel) {
        panel.hidden = expanded;
      }
    });
  });

  // Contact Inquiry Form Validation & Honest Email Fallback
  const form = document.getElementById("consultation-form");
  const submitBtn = document.getElementById("submit-inquiry-btn");
  const formErrorSummary = document.getElementById("form-error-summary");
  const fallbackBox = document.getElementById("inquiry-fallback");
  const fallbackPreview = document.getElementById("fallback-preview");
  const gmailLink = document.getElementById("fallback-gmail-link");
  const mailtoLink = document.getElementById("fallback-mailto-link");
  const copyBtn = document.getElementById("fallback-copy-btn");
  const copyStatus = document.getElementById("fallback-copy-status");

  let isSubmitting = false;
  let lastSubmittedSignature = "";

  function getErrorElement(field) {
    const id = field.getAttribute("id");
    return id ? document.getElementById(id + "-error") : null;
  }

  function showFieldError(field, message) {
    field.setAttribute("aria-invalid", "true");
    field.classList.add("is-invalid");
    const errEl = getErrorElement(field);
    if (errEl) {
      errEl.textContent = message;
      errEl.hidden = false;
    }
  }

  function clearFieldError(field) {
    field.removeAttribute("aria-invalid");
    field.classList.remove("is-invalid");
    const errEl = getErrorElement(field);
    if (errEl) {
      errEl.textContent = "";
      errEl.hidden = true;
    }
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  }

  function isValidOptionalUrl(raw) {
    if (!raw) return true;
    const candidate = /^https?:\/\//i.test(raw) ? raw : "https://" + raw;
    try {
      const parsed = new URL(candidate);
      return parsed.hostname.includes(".");
    } catch (_) {
      return false;
    }
  }

  if (form) {
    const watchedFields = form.querySelectorAll("input, select, textarea");
    watchedFields.forEach(function (field) {
      field.addEventListener("input", function () {
        clearFieldError(field);
        if (formErrorSummary) {
          formErrorSummary.hidden = true;
          formErrorSummary.textContent = "";
        }
      });
      field.addEventListener("change", function () {
        clearFieldError(field);
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (isSubmitting) return;

      // Honeypot check (bot prevention)
      const honeypot = document.getElementById("company-website-hp");
      if (honeypot && honeypot.value.trim() !== "") {
        return;
      }

      const fullName = document.getElementById("full-name");
      const businessName = document.getElementById("business-name");
      const businessEmail = document.getElementById("business-email");
      const websiteUrl = document.getElementById("website-url");
      const service = document.getElementById("service");
      const budget = document.getElementById("budget");
      const description = document.getElementById("project-description");

      const errors = [];

      [fullName, businessName, businessEmail, websiteUrl, service, description].forEach(
        function (f) {
          if (f) clearFieldError(f);
        }
      );

      if (!fullName || fullName.value.trim().length < 2) {
        showFieldError(fullName, "Please enter your full name (at least 2 characters).");
        errors.push({ field: fullName, label: "Full name" });
      }

      if (!businessName || businessName.value.trim().length < 2) {
        showFieldError(businessName, "Please enter your business or company name.");
        errors.push({ field: businessName, label: "Business name" });
      }

      if (!businessEmail || !isValidEmail(businessEmail.value.trim())) {
        showFieldError(businessEmail, "Please enter a valid business email address.");
        errors.push({ field: businessEmail, label: "Business email" });
      }

      if (websiteUrl && !isValidOptionalUrl(websiteUrl.value.trim())) {
        showFieldError(
          websiteUrl,
          "Please enter a valid website URL (e.g., https://yourstore.com) or leave this blank."
        );
        errors.push({ field: websiteUrl, label: "Website URL" });
      }

      if (!service || !service.value) {
        showFieldError(service, "Please select the service you are interested in.");
        errors.push({ field: service, label: "Interested service" });
      }

      if (!description || description.value.trim().length < 15) {
        showFieldError(
          description,
          "Please share at least 15 characters describing your business challenge or goals."
        );
        errors.push({ field: description, label: "Project description" });
      }

      if (errors.length > 0) {
        if (formErrorSummary) {
          formErrorSummary.textContent =
            "Please check the highlighted fields before continuing: " +
            errors
              .map(function (e) {
                return e.label;
              })
              .join(", ") +
            ".";
          formErrorSummary.hidden = false;
        }
        errors[0].field.focus();
        return;
      }

      const payload = {
        fullName: fullName.value.trim(),
        businessName: businessName.value.trim(),
        businessEmail: businessEmail.value.trim(),
        websiteUrl: websiteUrl ? websiteUrl.value.trim() || "Not provided" : "Not provided",
        service: service.value,
        budget: budget && budget.value ? budget.value : "Not specified",
        description: description.value.trim()
      };

      const signature = JSON.stringify(payload);
      if (signature === lastSubmittedSignature && fallbackBox && !fallbackBox.hidden) {
        fallbackBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
        return;
      }

      isSubmitting = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Preparing Inquiry...";
      }

      const emailSubject =
        "MetricRise Consultation Inquiry: " +
        payload.service +
        " — " +
        payload.businessName;

      const emailBody = [
        "Hello Muhammad Inshal / MetricRise,",
        "",
        "I would like to request a free analytics consultation.",
        "",
        "Full Name: " + payload.fullName,
        "Business Name: " + payload.businessName,
        "Business Email: " + payload.businessEmail,
        "Website URL: " + payload.websiteUrl,
        "Interested Service: " + payload.service,
        "Estimated Budget: " + payload.budget,
        "",
        "Business Challenge / Project Description:",
        payload.description,
        "",
        "Sent via MetricRise website inquiry form"
      ].join("\n");

      const encodedSubject = encodeURIComponent(emailSubject);
      const encodedBody = encodeURIComponent(emailBody);

      const mailtoHref =
        "mailto:" +
        CONTACT_EMAIL +
        "?subject=" +
        encodedSubject +
        "&body=" +
        encodedBody;

      const gmailHref =
        "https://mail.google.com/mail/?view=cm&fs=1&to=" +
        encodeURIComponent(CONTACT_EMAIL) +
        "&su=" +
        encodedSubject +
        "&body=" +
        encodedBody;

      if (mailtoLink) mailtoLink.href = mailtoHref;
      if (gmailLink) gmailLink.href = gmailHref;
      if (fallbackPreview) fallbackPreview.textContent = emailBody;
      if (copyStatus) copyStatus.textContent = "";

      if (fallbackBox) {
        fallbackBox.hidden = false;
        fallbackBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }

      lastSubmittedSignature = signature;

      // Attempt to launch default mail client for immediate handoff while keeping fallback visible
      window.location.href = mailtoHref;

      window.setTimeout(function () {
        isSubmitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Request a Free Consultation";
        }
      }, 1500);
    });
  }

  if (copyBtn && fallbackPreview) {
    copyBtn.addEventListener("click", function () {
      const textToCopy = fallbackPreview.textContent || "";
      if (!textToCopy) return;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(textToCopy)
          .then(function () {
            if (copyStatus) {
              copyStatus.textContent =
                "Inquiry details copied. Paste into an email to " + CONTACT_EMAIL + ".";
            }
          })
          .catch(function () {
            if (copyStatus) {
              copyStatus.textContent =
                "Could not auto-copy. Please select the text above or use Gmail / Email App.";
            }
          });
      }
    });
  }
})();
