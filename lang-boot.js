/* runs before paint: applies the saved language to <html> so there is no flash */
(function () {
  try {
    var q = new URLSearchParams(location.search).get("lang");
    var s = q || localStorage.getItem("he-lang");
    if (s === "en") {
      var h = document.documentElement;
      h.lang = "en";
      h.dir = "ltr";
      h.className += " lang-en";
    }
  } catch (e) {}
})();
