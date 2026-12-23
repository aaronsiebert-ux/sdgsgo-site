// SDG SGO section 25F credit estimator. Runs only in the browser: no network calls, nothing is stored or sent.
(function () {
  var root = document.getElementById('credit-estimator');
  if (!root) return;
  var CAP = 1700;
  var giftRange = root.querySelector('#est-gift-range');
  var giftNum = root.querySelector('#est-gift');
  var oweCheck = root.querySelector('#est-owe-enough');
  var taxWrap = root.querySelector('#est-tax-wrap');
  var taxNum = root.querySelector('#est-tax');
  var out = {
    gift: root.querySelector('#est-out-gift'),
    credit: root.querySelector('#est-out-credit'),
    net: root.querySelector('#est-out-net'),
    carry: root.querySelector('#est-out-carry'),
    carryNote: root.querySelector('#est-carry-note'),
    bi: root.querySelector('#est-out-biweekly'),
    sm: root.querySelector('#est-out-semimonthly'),
    mo: root.querySelector('#est-out-monthly')
  };
  function num(v) { var n = parseFloat(String(v).replace(/[^0-9.]/g, '')); return isFinite(n) && n > 0 ? n : 0; }
  function money(n) { var whole = Math.abs(n - Math.round(n)) < 0.005; return '$' + n.toLocaleString('en-US', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 }); }
  var gift = 1700;
  function calc() {
    var credit = Math.min(gift, CAP);
    var carry = 0;
    var limited = false;
    if (!oweCheck.checked && taxNum.value.trim() !== '') {
      var tax = num(taxNum.value);
      if (tax < credit) { carry = credit - tax; credit = tax; limited = true; }
    }
    out.gift.textContent = money(gift);
    out.credit.textContent = money(credit);
    out.net.textContent = money(Math.max(0, gift - credit));
    out.carry.textContent = money(carry);
    out.carryNote.hidden = !(carry > 0);
    out.bi.textContent = money(gift / 26);
    out.sm.textContent = money(gift / 24);
    out.mo.textContent = money(gift / 12);
    root.setAttribute('data-limited', limited ? 'yes' : 'no');
  }
  function setGift(v, fromRange) {
    gift = Math.max(0, num(v));
    if (!fromRange) giftRange.value = Math.min(Math.max(gift, 100), 5000);
    if (fromRange) giftNum.value = gift;
    calc();
  }
  giftRange.addEventListener('input', function () { setGift(giftRange.value, true); });
  giftNum.addEventListener('input', function () { setGift(giftNum.value, false); });
  giftNum.addEventListener('blur', function () { giftNum.value = gift; });
  oweCheck.addEventListener('change', function () { taxWrap.hidden = oweCheck.checked; if (!oweCheck.checked) taxNum.focus(); calc(); });
  taxNum.addEventListener('input', calc);
  root.querySelectorAll('[data-est-preset]').forEach(function (b) {
    b.addEventListener('click', function () { giftNum.value = b.getAttribute('data-est-preset'); setGift(giftNum.value, false); });
  });
  taxWrap.hidden = oweCheck.checked;
  setGift(giftNum.value || 1700, false);
  root.classList.add('est-ready');
})();
