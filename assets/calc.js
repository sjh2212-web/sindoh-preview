// 렌탈료 계산기: window.CALC = [{m 기종, base 월요금, vol [[이름, 더할 금액]], fax [[이름, 금액]]}]
(function () {
  var M = window.CALC || [];
  var $ = function (id) { return document.getElementById(id); };
  var sm = $("c-model"), sv = $("c-vol"), sf = $("c-fax"), out = $("c-total"), fw = $("c-faxwrap");
  if (!sm) return;
  var won = function (n) { return n.toLocaleString("ko-KR") + "원"; };
  function fill(sel, list) {
    sel.innerHTML = list.map(function (x, i) { return '<option value="' + i + '">' + x[0].replace(/</g, "&lt;") + (x[1] ? " (+" + won(x[1]) + ")" : "") + "</option>"; }).join("");
  }
  function pick() { var m = M[sm.value]; fill(sv, m.vol); fill(sf, m.fax); fw.style.display = m.fax.length ? "" : "none"; calc(); }
  function calc() {
    var m = M[sm.value]; var v = m.vol[sv.value] || ["", 0]; var f = m.fax[sf.value] || ["", 0];
    out.textContent = "월 " + won(m.base + v[1] + f[1]);
  }
  sm.addEventListener("change", pick); sv.addEventListener("change", calc); sf.addEventListener("change", calc);
  pick();
})();
