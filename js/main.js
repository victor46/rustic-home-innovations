(function () {
  "use strict";

  var IMAGE_SRC_PATTERN = /^images\/[a-z0-9._-]+\.(jpe?g|png|svg|webp)$/i;
  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var PHONE_PATTERN = /^[0-9+().\-\s]{7,20}$/;
  var CONTACT_EMAIL = "rusticroanoke@gmail.com";
  var PROJECT_PRESETS = {
    kitchen: "Kitchen",
    bathroom: "Bathroom",
    deck: "Deck or porch",
    addition: "Addition",
    wholehome: "Whole-home remodel",
    custom: "Custom build",
    repair: "Repair or other"
  };

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function stripHeader(value) {
    return String(value || "")
      .replace(/[\r\n\u0000]/g, " ")
      .trim()
      .slice(0, 300);
  }

  function isSafeImageSrc(src) {
    return typeof src === "string" && IMAGE_SRC_PATTERN.test(src);
  }

  function setYear() {
    var el = $("#year");
    if (el) {
      el.textContent = String(new Date().getFullYear());
    }
  }

  function initNav() {
    var toggle = $(".nav-toggle");
    var nav = $("#site-nav");
    if (!toggle || !nav) {
      return;
    }

    toggle.addEventListener("click", function () {
      var open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "Close" : "Menu";
    });

    $all("#site-nav a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "Menu";
      });
    });
  }

  function initFilters() {
    var buttons = $all("[data-filter]");
    var items = $all(".gallery-item");
    if (!buttons.length) {
      return;
    }

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        var filter = button.getAttribute("data-filter") || "all";
        buttons.forEach(function (other) {
          other.setAttribute("aria-pressed", other === button ? "true" : "false");
        });
        items.forEach(function (item) {
          var category = item.getAttribute("data-category") || "";
          var show = filter === "all" || category === filter;
          item.classList.toggle("is-hidden", !show);
        });
      });
    });
  }

  function initLightbox() {
    var dialog = $("#lightbox");
    var image = $("#lightbox-image");
    var caption = $("#lightbox-caption");
    var closeBtn = $("#lightbox-close");
    if (!dialog || !image || !caption) {
      return;
    }

    function close() {
      if (typeof dialog.close === "function") {
        dialog.close();
      }
      image.removeAttribute("src");
      caption.textContent = "";
    }

    $all(".gallery-item, .js-lightbox").forEach(function (item) {
      item.addEventListener("click", function () {
        var src = item.getAttribute("data-src") || (item.querySelector("img") && item.querySelector("img").getAttribute("src"));
        var alt = item.getAttribute("data-alt") || "";
        if (!isSafeImageSrc(src)) {
          return;
        }
        image.setAttribute("src", src);
        image.setAttribute("alt", alt);
        caption.textContent = alt;
        if (typeof dialog.showModal === "function") {
          dialog.showModal();
        }
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", close);
    }

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) {
        close();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && dialog.open) {
        close();
      }
    });
  }

  function initFacebookFrame() {
    var frame = $("#facebook-embed");
    var fallback = $("#facebook-fallback");
    if (!frame || !fallback) {
      return;
    }

    var allowed = "https://www.facebook.com/plugins/page.php";
    var src = frame.getAttribute("src") || "";
    if (src.indexOf(allowed) !== 0) {
      frame.removeAttribute("src");
      fallback.classList.add("is-visible");
      return;
    }

    var wrap = frame.parentElement;
    var width = 500;
    if (wrap && wrap.clientWidth) {
      width = Math.max(180, Math.min(500, wrap.clientWidth));
    }
    var height = 900;
    var next =
      allowed +
      "?href=" +
      encodeURIComponent("https://www.facebook.com/RusticInnovationsInc") +
      "&tabs=timeline&width=" +
      width +
      "&height=" +
      height +
      "&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=true";
    frame.setAttribute("width", String(width));
    frame.setAttribute("height", String(height));
    frame.style.height = height + "px";
    if (src !== next) {
      frame.setAttribute("src", next);
    }
  }

  function initForm() {
    var form = $("#estimate-form");
    var note = $("#form-note");
    if (!form) {
      return;
    }

    var params = new URLSearchParams(window.location.search);
    var preset = PROJECT_PRESETS[String(params.get("project") || "").toLowerCase()];
    var select = form.elements.namedItem("project");
    if (preset && select) {
      select.value = preset;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (note) {
        note.textContent = "";
        note.className = "form-note";
      }

      var honeypot = form.querySelector("[name='company_website']");
      if (honeypot && honeypot.value) {
        if (note) {
          note.textContent = "Thanks. If this was sent in error, call us directly.";
          note.classList.add("is-ok");
        }
        return;
      }

      var name = stripHeader(form.elements.namedItem("name") && form.elements.namedItem("name").value);
      var phone = stripHeader(form.elements.namedItem("phone") && form.elements.namedItem("phone").value);
      var email = stripHeader(form.elements.namedItem("email") && form.elements.namedItem("email").value);
      var project = stripHeader(form.elements.namedItem("project") && form.elements.namedItem("project").value);
      var message = stripHeader(form.elements.namedItem("message") && form.elements.namedItem("message").value).slice(0, 1500);

      if (name.length < 2) {
        fail("Please enter your name.");
        return;
      }
      if (!PHONE_PATTERN.test(phone)) {
        fail("Please enter a valid phone number.");
        return;
      }
      if (email && !EMAIL_PATTERN.test(email)) {
        fail("Please enter a valid email, or leave it blank and we will use your phone number.");
        return;
      }
      if (!project) {
        fail("Please choose a project type.");
        return;
      }

      var subject = "Estimate request from " + name + " — " + project;
      var body = [
        "Name: " + name,
        "Phone: " + phone,
        "Email: " + (email || "(not provided)"),
        "Project: " + project,
        "",
        message || "(no additional details)"
      ].join("\n");

      window.location.assign(
        "mailto:" +
          CONTACT_EMAIL +
          "?subject=" +
          encodeURIComponent(subject) +
          "&body=" +
          encodeURIComponent(body)
      );
      if (note) {
        note.textContent = "Your email app should open with the estimate request. If it does not, call (540) 759-1088 or email rusticroanoke@gmail.com.";
        note.classList.add("is-ok");
      }
    });

    function fail(text) {
      if (note) {
        note.textContent = text;
        note.classList.add("is-error");
      }
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    setYear();
    initNav();
    initFilters();
    initLightbox();
    initFacebookFrame();
    initForm();
  });
})();
