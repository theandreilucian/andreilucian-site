(function () {
  var sticky = document.getElementById("stickyCta");
  var hero = document.getElementById("hero");
  var contact = document.getElementById("contact");

  function syncSticky() {
    if (!sticky || !hero) return;
    if (window.matchMedia("(min-width: 720px)").matches) {
      sticky.setAttribute("hidden", "");
      return;
    }
    var heroOut = hero.getBoundingClientRect().bottom < 8;
    var overContact = false;
    if (contact) {
      var r = contact.getBoundingClientRect();
      overContact = r.top < window.innerHeight - 80 && r.bottom > 80;
    }
    if (heroOut && !overContact) sticky.removeAttribute("hidden");
    else sticky.setAttribute("hidden", "");
  }

  syncSticky();
  window.addEventListener("scroll", syncSticky, { passive: true });
  window.addEventListener("resize", syncSticky);

  document.querySelectorAll("[data-video]").forEach(function (shell) {
    var btn = shell.querySelector(".poster-btn");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var src = shell.getAttribute("data-video");
      var poster = shell.getAttribute("data-poster") || "";
      var video = document.createElement("video");
      video.controls = true;
      video.playsInline = true;
      video.preload = "metadata";
      if (poster) video.poster = poster;
      video.src = src;
      shell.innerHTML = "";
      shell.appendChild(video);
      video.play().catch(function () {});
    });
  });

  // Re-apply hash targets after lazy images shift layout (e.g. /coaching → #pricing).
  function scrollToHash() {
    var id = (location.hash || "").replace(/^#/, "");
    if (!id) return;
    var el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ block: "start" });
  }

  var hashPending = !!(location.hash || "").replace(/^#/, "");
  if (hashPending) {
    window.addEventListener("load", function () {
      scrollToHash();
      var tries = 0;
      var timer = setInterval(function () {
        scrollToHash();
        tries += 1;
        if (tries >= 8) clearInterval(timer);
      }, 250);
    });
    window.addEventListener("hashchange", scrollToHash);
  }
})();
