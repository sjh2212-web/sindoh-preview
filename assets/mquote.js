// 기종 쪽 견적: 고른 매수 묶음·팩스를 사이트 옵션 금액대로 더하고 VAT 포함 금액과 약정 합계를 보여 준다.
(function () {
  var Q = window.MQ; if (!Q) return;
  var $ = function (id) { return document.getElementById(id); };
  var won = function (n) { return Math.round(n).toLocaleString("ko-KR") + "원"; };
  var txt = function (sel) { return sel ? sel.options[sel.selectedIndex].text : ""; };
  var last = "";
  function draw() {
    var v = $("mq-vol"), f = $("mq-fax"), a = $("mq-area");
    var sum = Q.base + Number(v.value) + (f ? Number(f.value) : 0);
    $("mq-total").textContent = "월 " + won(sum);
    $("mq-vat").textContent = "VAT 포함 월 " + won(sum * 1.1);
    $("mq-sum").textContent = Q.months ? Q.months + "개월 합계 " + won(sum * Q.months) + " (VAT 별도)" : "";
    last = "[신도판매 견적 문의] " + Q.m + " · " + txt(v).replace(/\s*\(\+[^)]*\)$/, "") + (f ? " · " + txt(f).replace(/\s*\(\+[^)]*\)$/, "") : "")
      + " → 월 " + won(sum) + "(VAT 별도). 설치할 곳: " + (a.value || "");
    var s = $("mq-sms"); s.href = "sms:" + Q.mobile + "?&body=" + encodeURIComponent(last);
  }
  ["mq-vol", "mq-fax", "mq-area"].forEach(function (id) { var e = $(id); if (e) e.addEventListener("change", draw); });
  $("mq-kakao").addEventListener("click", function (e) { e.preventDefault(); window.KAKAO && window.KAKAO.open(last + "\n(신도판매 홈페이지 " + Q.m + " 쪽)"); });
  $("mq-print").addEventListener("click", function () { document.body.classList.add("printing-quote"); window.print(); setTimeout(function () { document.body.classList.remove("printing-quote"); }, 500); });
  draw();
})();
