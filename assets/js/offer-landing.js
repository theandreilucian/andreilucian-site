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
})();
