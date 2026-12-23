// 기존 손님 칸: 번호를 넣으면 잠긴 목록에서 우리 업체 담당자를 풀어 바로 전화 단추를 만든다.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var form = $("cu-form"); if (!form) return;
  var OFFICE = form.getAttribute("data-office"), OFFICE_TEL = OFFICE.replace(/\D/g, "");
  // 작은 SHA-256 (http 주소에서도 되게 직접 계산)
  function sha256(bytes) {
    var K = [], H = [], i, j;
    function frac(x) { return ((x - Math.floor(x)) * 4294967296) | 0; }
    for (var n = 2, c = 0; c < 64; n++) { var p = true; for (j = 2; j * j <= n; j++) if (n % j === 0) { p = false; break; } if (p) { if (c < 8) H[c] = frac(Math.sqrt(n)); K[c++] = frac(Math.cbrt(n)); } }
    var l = bytes.length, m = new Uint8Array(((l + 9 + 63) >> 6) << 6); m.set(bytes); m[l] = 0x80;
    var bits = l * 8, dv = new DataView(m.buffer); dv.setUint32(m.length - 4, bits >>> 0); dv.setUint32(m.length - 8, Math.floor(bits / 4294967296));
    var w = new Array(64);
    for (i = 0; i < m.length; i += 64) {
      for (j = 0; j < 16; j++) w[j] = dv.getInt32(i + j * 4);
      for (j = 16; j < 64; j++) { var a = w[j - 15], b = w[j - 2];
        var s0 = ((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3), s1 = ((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10);
        w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0; }
      var A = H[0], B = H[1], C = H[2], D = H[3], E = H[4], F = H[5], G = H[6], X = H[7];
      for (j = 0; j < 64; j++) {
        var S1 = ((E >>> 6) | (E << 26)) ^ ((E >>> 11) | (E << 21)) ^ ((E >>> 25) | (E << 7)), ch = (E & F) ^ (~E & G);
        var t1 = (X + S1 + ch + K[j] + w[j]) | 0, S0 = ((A >>> 2) | (A << 30)) ^ ((A >>> 13) | (A << 19)) ^ ((A >>> 22) | (A << 10));
        var t2 = (S0 + ((A & B) ^ (A & C) ^ (B & C))) | 0;
        X = G; G = F; F = E; E = (D + t1) | 0; D = C; C = B; B = A; A = (t1 + t2) | 0;
      }
      H[0] = (H[0] + A) | 0; H[1] = (H[1] + B) | 0; H[2] = (H[2] + C) | 0; H[3] = (H[3] + D) | 0; H[4] = (H[4] + E) | 0; H[5] = (H[5] + F) | 0; H[6] = (H[6] + G) | 0; H[7] = (H[7] + X) | 0;
    }
    var out = new Uint8Array(32); for (i = 0; i < 8; i++) new DataView(out.buffer).setInt32(i * 4, H[i]); return out;
  }
  var enc = function (s) { return new TextEncoder().encode(s); };
  var hex = function (b) { return Array.prototype.map.call(b, function (x) { return (x < 16 ? "0" : "") + x.toString(16); }).join(""); };
  function unlock(salt, d, b64) {
    var data = Uint8Array.from(atob(b64), function (ch) { return ch.charCodeAt(0); }), out = new Uint8Array(data.length);
    for (var i = 0, blk = 0; i < data.length; blk++) { var k = sha256(enc(salt + "|k|" + d + "|" + blk)); for (var j = 0; j < 32 && i < data.length; j++, i++) out[i] = data[i] ^ k[j]; }
    return JSON.parse(new TextDecoder().decode(out));
  }
  window.__cuTest = { sha256: sha256, unlock: unlock, hex: hex, enc: enc };
  var list = null;
  function load() { return list ? Promise.resolve(list) : fetch(form.getAttribute("data-src")).then(function (r) { return r.json(); }).then(function (j) { list = j; return j; }); }
  var telOf = function (p) { return "tel:" + String(p).replace(/\D/g, ""); };
  function show(rec) {
    var box = $("cu-result"); box.hidden = false; form.hidden = true;
    if (rec) {
      $("cu-title").textContent = rec.c;
      $("cu-sub").textContent = "담당 " + rec.n;
      $("cu-as").href = telOf(rec.p); $("cu-as-t").textContent = "고장 접수";
      $("cu-toner").href = telOf(rec.p); $("cu-toner-t").textContent = "토너 주문";
      $("cu-sms").href = "sms:" + String(rec.p).replace(/\D/g, "") + "?&body=" + encodeURIComponent("[" + rec.c + "] 고장 접수 / 토너 주문: ");
      $("cu-sms").hidden = false;
    } else {
      $("cu-title").textContent = "등록되지 않은 번호";
      $("cu-sub").textContent = "사무실 " + OFFICE;
      $("cu-as").href = $("cu-toner").href = "tel:" + OFFICE_TEL;
      $("cu-as-t").textContent = "고장 접수"; $("cu-toner-t").textContent = "토너 주문";
      $("cu-sms").hidden = true;
    }
  }
  function find(raw, remember) {
    var d = String(raw).replace(/\D/g, "");
    if (d.length < 7) { $("cu-err").textContent = "번호 확인 필요"; return; }
    $("cu-err").textContent = "";
    load().then(function (j) {
      var id = hex(sha256(enc(j.salt + "|id|" + d))).slice(0, 24), rec = j.map[id] ? unlock(j.salt, d, j.map[id]) : null;
      if (rec && remember) try { localStorage.setItem("sindoh-client", JSON.stringify(rec)); } catch (e) {}
      show(rec);
    }).catch(function () { show(null); });
  }
  form.addEventListener("submit", function (e) { e.preventDefault(); find($("cu-no").value, $("cu-keep").checked); });
  $("cu-reset").addEventListener("click", function () { try { localStorage.removeItem("sindoh-client"); } catch (e) {} $("cu-result").hidden = true; form.hidden = false; $("cu-no").value = ""; $("cu-no").focus(); });
  try { var saved = JSON.parse(localStorage.getItem("sindoh-client") || "null"); if (saved && saved.p) show(saved); } catch (e) {}
})();
