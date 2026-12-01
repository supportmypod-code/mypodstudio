/* MyPod content pages: small UI helpers (theme, menu, reveals, TOC, blog filter). */
(function () {
  var d = document, h = d.documentElement;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* theme: shared with the homepage via localStorage "mypodTheme" */
  function apply(t) {
    if (t === "light") h.setAttribute("data-theme", "light"); else h.removeAttribute("data-theme");
    var m = d.querySelector('meta[name="theme-color"]'); if (m) m.content = t === "light" ? "#ecedee" : "#07080a";
  }
  d.querySelectorAll(".themebtn").forEach(function (b) {
    b.addEventListener("click", function () {
      var t = h.getAttribute("data-theme") === "light" ? "dark" : "light";
      apply(t); try { localStorage.setItem("mypodTheme", t); } catch (e) {}
    });
  });

  /* mobile menu */
  var nav = d.getElementById("nav"), hamb = d.querySelector(".hamb");
  if (nav && hamb) {
    hamb.addEventListener("click", function () { hamb.setAttribute("aria-expanded", nav.classList.toggle("open")); });
    d.addEventListener("click", function (e) { if (!nav.contains(e.target) && !hamb.contains(e.target)) { nav.classList.remove("open"); hamb.setAttribute("aria-expanded", "false"); } });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape") { nav.classList.remove("open"); hamb.setAttribute("aria-expanded", "false"); } });
  }

  /* header shrink, scroll waterline, sticky book bar */
  var top = d.querySelector(".top"), prog = d.querySelector(".v3-prog"), sb = d.querySelector(".stickybook"), foot = d.querySelector("footer");
  function onScroll() {
    var y = window.scrollY || 0, max = (d.documentElement.scrollHeight - innerHeight) || 1;
    if (top) top.classList.toggle("scrolled", y > 8);
    if (prog) prog.style.setProperty("--sp", Math.min(1, y / max).toFixed(4));
    if (sb) { var nearFoot = foot && foot.getBoundingClientRect().top < innerHeight; sb.classList.toggle("show", y > 480 && !nearFoot); }
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* reveals */
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    d.querySelectorAll(".up,.v3-word").forEach(function (el) { io.observe(el); });
  } else d.querySelectorAll(".up,.v3-word").forEach(function (el) { el.classList.add("on"); });

  /* card spotlight */
  d.querySelectorAll(".card").forEach(function (c) {
    c.addEventListener("pointermove", function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty("--mx", (e.clientX - r.left) + "px"); c.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  /* article table of contents: highlight the section in view */
  var toc = d.querySelectorAll(".toc a");
  if (toc.length && "IntersectionObserver" in window) {
    var map = {}; toc.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var tio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { toc.forEach(function (a) { a.classList.remove("on"); }); var a = map[e.target.id]; if (a) a.classList.add("on"); } });
    }, { rootMargin: "-20% 0px -70% 0px" });
    d.querySelectorAll(".article h2[id]").forEach(function (s) { tio.observe(s); });
  }

  /* blog topic filter */
  var fb = d.querySelectorAll(".bfilter button");
  fb.forEach(function (b) {
    b.addEventListener("click", function () {
      var t = b.getAttribute("data-t");
      fb.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      d.querySelectorAll(".posts>li").forEach(function (li) { li.hidden = t !== "all" && li.getAttribute("data-t") !== t; });
    });
  });

  var yr = d.getElementById("year"); if (yr) yr.textContent = new Date().getFullYear();
})();
