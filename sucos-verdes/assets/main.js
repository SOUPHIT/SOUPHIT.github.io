(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Mobile nav */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        toggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
      });
    });
  }

  /* Header shadow */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* Scroll reveals */
  var reveals = document.querySelectorAll(".reveal");
  if (reduce) {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  } else if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* Barra de compra no celular: só aparece depois que a seção de preço passou */
  var sticky = document.getElementById("sticky-buy");
  var preco = document.getElementById("preco");
  if (sticky && preco) {
    var checkSticky = function () {
      var r = preco.getBoundingClientRect();
      sticky.classList.toggle("is-on", r.bottom < window.innerHeight * 0.5);
    };
    checkSticky();
    window.addEventListener("scroll", checkSticky, { passive: true });
    window.addEventListener("resize", checkSticky);
  }

  /* FAQ accordion */
  document.querySelectorAll(".faq-item button").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.closest(".faq-item");
      var open = btn.getAttribute("aria-expanded") === "true";
      document.querySelectorAll(".faq-item").forEach(function (other) {
        other.classList.remove("is-open");
        var b = other.querySelector("button");
        if (b) b.setAttribute("aria-expanded", "false");
      });
      if (!open) {
        item.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* Loja filters */
  var filterBtns = document.querySelectorAll("[data-filter]");
  var cards = document.querySelectorAll("[data-category]");
  if (filterBtns.length && cards.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var f = btn.getAttribute("data-filter");
        filterBtns.forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        cards.forEach(function (card) {
          var show = f === "todos" || card.getAttribute("data-category") === f;
          card.hidden = !show;
        });
      });
    });
  }

  /* Testimonials carousel */
  var carousel = document.querySelector("[data-carousel]");
  if (carousel) {
    var slides = Array.prototype.slice.call(carousel.querySelectorAll(".t-card"));
    var dots = Array.prototype.slice.call(carousel.querySelectorAll(".dot"));
    var prev = carousel.querySelector("[data-prev]");
    var next = carousel.querySelector("[data-next]");
    var i = 0;
    var timer;

    function go(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, idx) { s.classList.toggle("is-active", idx === i); });
      dots.forEach(function (d, idx) { d.setAttribute("aria-current", idx === i ? "true" : "false"); });
    }
    function play() {
      stop();
      if (reduce) return;
      timer = window.setInterval(function () { go(i + 1); }, 6500);
    }
    function stop() { if (timer) window.clearInterval(timer); }

    if (prev) prev.addEventListener("click", function () { go(i - 1); play(); });
    if (next) next.addEventListener("click", function () { go(i + 1); play(); });
    dots.forEach(function (d, idx) {
      d.addEventListener("click", function () { go(idx); play(); });
    });
    carousel.addEventListener("mouseenter", stop);
    carousel.addEventListener("mouseleave", play);
    carousel.addEventListener("focusin", stop);
    carousel.addEventListener("focusout", play);
    go(0);
    play();
  }

  /* Product tabs */
  var tabBtns = document.querySelectorAll("[data-tab]");
  if (tabBtns.length) {
    tabBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-tab");
        tabBtns.forEach(function (b) { b.setAttribute("aria-selected", b === btn ? "true" : "false"); });
        document.querySelectorAll(".tab-panel").forEach(function (p) {
          p.classList.toggle("is-active", p.id === id);
        });
      });
    });
  }

  /* Apply affiliate_url from the product map when it is filled in. */
  if (window.SOUPHIT_PRODUCTS && typeof window.souphitBuyUrl === "function") {
    var byId = {};
    window.SOUPHIT_PRODUCTS.forEach(function (p) { byId[p.id] = p; });
    document.querySelectorAll("a.js-buy[data-product-id]").forEach(function (a) {
      var p = byId[a.getAttribute("data-product-id")];
      if (!p) return;
      a.setAttribute("href", window.souphitBuyUrl(p));
      if (p.affiliate_url) {
        a.setAttribute("rel", "sponsored nofollow noopener");
      }
    });
  }

})();
