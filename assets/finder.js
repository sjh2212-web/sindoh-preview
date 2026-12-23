// 전체 기종 서랍: 머리의 '전체 기종' 단추로 열고, 종류 단추로 거른다.
(function () {
  var box = document.getElementById("finder"), btn = document.querySelector(".finder-btn");
  if (!box || !btn) return;
  function show(on) {
    box.hidden = !on; btn.setAttribute("aria-expanded", on ? "true" : "false");
    document.documentElement.style.overflow = on ? "hidden" : "";
    if (on) box.querySelector(".f-x").focus(); else btn.focus();
  }
  btn.addEventListener("click", function () { show(true); });
  box.addEventListener("click", function (e) {
    if (e.target === box || e.target.closest(".f-x")) return show(false);
    var t = e.target.closest(".f-tabs button"); if (!t) return;
    [].forEach.call(box.querySelectorAll(".f-tabs button"), function (b) { b.classList.toggle("on", b === t); });
    var g = t.getAttribute("data-g");
    [].forEach.call(box.querySelectorAll(".f-list li"), function (li) { li.hidden = !!g && li.getAttribute("data-g") !== g; });
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !box.hidden) show(false); });
})();
