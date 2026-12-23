// 1분 견적: 흑백/컬러·용지·매수를 고르면 사이트 옵션 금액으로 가장 싼 기종을 골라 월 요금을 보여 준다.
(function () {
  var Q = window.QUOTE; if (!Q) return;
  var $ = function (id) { return document.getElementById(id); };
  var val = function (n) { var e = document.querySelector('input[name="' + n + '"]:checked'); return e ? e.value : ""; };
  var won = function (n) { return n.toLocaleString("ko-KR") + "원"; };
  var last = "";
  function best(color, paper, vol) {
    var pool = Q.list.filter(function (x) {
      if (paper === "A4" ? x.k !== "small" : x.k === "small") return false;
      return color === "color" ? x.color : true;
    });
    if (!pool.length) pool = Q.list.filter(function (x) { return x.k !== "small" && (color !== "color" || x.color); });
    var out = null;
    pool.forEach(function (x) {
      var t = x.t.filter(function (r) { return r[0] >= vol; }).sort(function (a, b) { return a[0] - b[0]; })[0];
      if (!t) return;
      var sum = x.b + t[1];
      if (!out || sum < out.sum || (sum === out.sum && x.pick > out.x.pick)) out = { x: x, t: t, sum: sum };
    });
    return out;
  }
  function draw() {
    var color = val("q-color"), paper = val("q-paper"), vol = Number(val("q-vol"));
    var r = best(color, paper, vol);
    var area = $("q-area").value;
    $("q-sel").innerHTML = [color === "color" ? "흑백+컬러" : "흑백", paper, "월 " + vol.toLocaleString("ko-KR") + "장", area || "지역 미선택"].map(function (t) { return "<span>" + t + "</span>"; }).join("");
    var card = document.querySelector(".q-card"); if (card) { card.classList.remove("bump"); void card.offsetWidth; card.classList.add("bump"); }
    if (!r) { $("q-pick").textContent = "맞춤 기종 상담"; $("q-total").textContent = "요금 문의"; $("q-detail").textContent = ""; last = ""; return; }
    var kind = (color === "color" ? "컬러" : "흑백") + " " + (r.x.k === "small" ? "A4" : "A3");
    $("q-pick").innerHTML = '추천 · <a href="/sindoh-preview/models/' + r.x.s + '/">신도리코 ' + r.x.m + "</a> " + kind;
    $("q-total").textContent = "월 " + won(r.sum);
    $("q-detail").textContent = "기본 " + won(r.x.b) + " + 출력 매수 " + won(r.t[1]) + " · VAT 별도";
    last = "[신도판매 견적 문의] " + kind + " · 한 달 " + vol.toLocaleString("ko-KR") + "장 → " + r.x.m + " 월 " + won(r.sum) + "(VAT 별도). 설치할 곳: " + ($("q-area").value || "");
    var sms = $("q-sms"); sms.href = sms.href.split("?")[0] + "?&body=" + encodeURIComponent(last);
  }
  document.querySelectorAll('.quote input[type="radio"]').forEach(function (e) { e.addEventListener("change", draw); });
  $("q-kakao").addEventListener("click", function (e) { e.preventDefault(); window.KAKAO && window.KAKAO.open(last + "\n(신도판매 홈페이지 1분 견적)"); });
  $("q-area").addEventListener("change", draw);
  draw();
})();
