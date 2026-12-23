// 카톡 문의 공용: 문의 글을 복사하고 안내 창을 띄운다.
// SITE.kakaoUrl(카카오톡 채널 대화 주소)을 받으면 '카카오톡 열기'가 바로 신도판매 대화창을 연다.
(function () {
  var S = window.SITE || {};
  function copy(t) {
    try { if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(t); return true; } } catch (e) {}
    var a = document.createElement("textarea"); a.value = t; a.setAttribute("readonly", ""); a.style.position = "fixed"; a.style.opacity = "0";
    document.body.appendChild(a); a.select(); a.setSelectionRange(0, t.length);
    var ok = false; try { ok = document.execCommand("copy"); } catch (e) {} a.remove(); return ok;
  }
  function open(text) {
    var ok = copy(text);
    var old = document.getElementById("ksheet"); if (old) old.remove();
    var d = document.createElement("div"); d.id = "ksheet"; d.className = "ksheet"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true");
    d.innerHTML = '<div class="ks-box"><strong class="ks-t"></strong><p class="ks-s"></p><textarea class="ks-text" readonly rows="4"></textarea>'
      + '<ol class="ks-steps"></ol><div class="ks-btns"><a class="btn ks-go"></a><button type="button" class="btn ghost ks-x">닫기</button></div></div>';
    d.querySelector(".ks-t").textContent = ok ? "견적 내용 복사됨" : "견적 내용";
    d.querySelector(".ks-s").textContent = "오픈채팅에 붙여넣기";
    d.querySelector(".ks-text").value = text;
    var steps = S.kakaoUrl ? [] : ["카카오톡 ID " + S.kakao];
    var ol = d.querySelector(".ks-steps");
    steps.forEach(function (x) { var li = document.createElement("li"); li.textContent = x; ol.appendChild(li); });
    var go = d.querySelector(".ks-go");
    go.textContent = S.kakaoUrl ? "오픈채팅 열기" : "카카오톡 열기";
    go.href = S.kakaoUrl || "kakaotalk://";
    function close() { d.remove(); document.removeEventListener("keydown", esc); }
    function esc(e) { if (e.key === "Escape") close(); }
    d.addEventListener("click", function (e) { if (e.target === d || e.target.classList.contains("ks-x")) close(); });
    document.addEventListener("keydown", esc);
    document.body.appendChild(d); go.focus();
  }
  window.KAKAO = { open: open, copy: copy };
  document.addEventListener("click", function (e) {
    var k = e.target.closest(".kakao-go");
    if (k) { e.preventDefault(); open(k.getAttribute("data-text") || "[신도판매 홈페이지 문의] "); return; }
    var c = e.target.closest(".copy-id");
    if (c) { var ok = copy(c.getAttribute("data-copy")); c.textContent = ok ? "복사됨" : "ID: " + c.getAttribute("data-copy"); }
  });
})();
