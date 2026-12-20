// Mobile nav
(function () {
  var btn = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
})();

function money(n) {
  if (!isFinite(n)) n = 0;
  return '$' + Math.round(n).toLocaleString('en-US');
}
function num(id) {
  var el = document.getElementById(id);
  var v = el ? parseFloat(String(el.value).replace(/[^0-9.\-]/g, '')) : 0;
  return isFinite(v) ? v : 0;
}
function setText(id, text) {
  var el = document.getElementById(id);
  if (el) el.textContent = text;
}

// CD vs MYGA calculator
(function () {
  var form = document.getElementById('cd-calc');
  if (!form) return;
  function calc() {
    var amt = num('cd-amount');
    var cd = num('cd-rate') / 100;
    var mg = num('myga-rate') / 100;
    var yrs = Math.max(1, Math.min(10, Math.round(num('cd-years'))));
    var tax = num('cd-tax') / 100;

    // CD: interest taxed each year, so it compounds at the after-tax rate
    var cdAfterTax = amt * Math.pow(1 + cd * (1 - tax), yrs);
    // MYGA: tax-deferred growth, taxed once on the gain at the end
    var mgPreTax = amt * Math.pow(1 + mg, yrs);
    var mgAfterTax = amt + (mgPreTax - amt) * (1 - tax);

    setText('r-cd', money(cdAfterTax));
    setText('r-myga', money(mgAfterTax));
    setText('r-myga-pre', money(mgPreTax));
    var diff = mgAfterTax - cdAfterTax;
    setText('r-diff', (diff >= 0 ? '+' : '−') + money(Math.abs(diff)));
    setText('r-years', yrs + (yrs === 1 ? ' year' : ' years'));
  }
  form.addEventListener('input', calc);
  calc();
})();

// Income gap calculator
(function () {
  var form = document.getElementById('gap-calc');
  if (!form) return;
  function calc() {
    var need = num('g-need');
    var ss = num('g-ss') + num('g-ss2');
    var pension = num('g-pension');
    var other = num('g-other');
    var yrs = Math.max(1, num('g-years'));
    var have = ss + pension + other;
    var gap = Math.max(0, need - have);
    setText('r-have', money(have) + '/mo');
    setText('r-gap', money(gap));
    setText('r-gap-yr', money(gap * 12) + '/yr');
    setText('r-gap-total', money(gap * 12 * yrs));
    setText('r-gap-years', yrs + ' years');
    var pct = need > 0 ? Math.round((have / need) * 100) : 0;
    setText('r-covered', Math.min(pct, 100) + '%');
    var msg = document.getElementById('r-msg');
    if (msg) {
      msg.textContent = gap > 0
        ? 'Your guaranteed income covers about ' + Math.min(pct, 100) + '% of what you need. The rest has to come from savings each month, through good markets and bad.'
        : 'Your guaranteed income covers your monthly needs. Your savings can be used for growth, emergencies and the things you want to do.';
    }
  }
  form.addEventListener('input', calc);
  calc();
})();

// Chat widget: load 30 seconds after the page opens so it doesn't pop up on arrival
(function () {
  setTimeout(function () {
    var s = document.createElement('script');
    s.src = 'https://widgets.leadconnectorhq.com/loader.js';
    s.setAttribute('data-resources-url', 'https://widgets.leadconnectorhq.com/chat-widget/loader.js');
    s.setAttribute('data-widget-id', '6abc263bb9739b9592ab30f6');
    s.async = true;
    document.body.appendChild(s);
  }, 30000);
})();

// ---------------------------------------------------------------
// GHL form IDs. Paste each form's ID here (the part after /widget/form/
// in its embed code). Until an ID is filled in, that feature stays off
// and the site works exactly as before.
var AGAR_FORMS = {
  report: '2eAj658e88jigbacTdao',      // "Calculator Report" form: first name, email, hidden report_link + report_type
  newsletter: 'IqPQJVq8XvufgIXVcsuC'   // "Monthly Retirement Note" form: first name, email
};
var GHL_FORM_URL = 'https://api.leadconnectorhq.com/widget/form/';

// Calculator report gate: headline number stays on screen, the details go by email
(function () {
  if (!AGAR_FORMS.report) return;
  var gates = document.querySelectorAll('.report-gate');
  if (!gates.length) return;

  function reportLink(type) {
    var p = new URLSearchParams();
    p.set('type', type);
    if (type === 'gap') {
      p.set('need', num('g-need')); p.set('ss', num('g-ss')); p.set('ss2', num('g-ss2'));
      p.set('pension', num('g-pension')); p.set('other', num('g-other')); p.set('years', num('g-years'));
    } else {
      p.set('amount', num('cd-amount')); p.set('cd', num('cd-rate')); p.set('myga', num('myga-rate'));
      p.set('years', num('cd-years')); p.set('tax', num('cd-tax'));
    }
    return 'https://askgregaboutretirement.com/report?' + p.toString();
  }

  Array.prototype.forEach.call(gates, function (gate) {
    var type = gate.getAttribute('data-report');
    var calc = gate.closest('.calc');
    if (calc) calc.classList.add('is-gated');
    gate.hidden = false;
    var btn = gate.querySelector('.gate-open');
    var holder = gate.querySelector('.gate-form');
    btn.addEventListener('click', function () {
      var q = new URLSearchParams();
      q.set('report_link', reportLink(type));
      q.set('report_type', type === 'gap' ? 'Income gap' : 'CD vs MYGA');
      holder.innerHTML = '';
      var f = document.createElement('iframe');
      f.src = GHL_FORM_URL + AGAR_FORMS.report + '?' + q.toString();
      f.style.height = '460px';
      f.title = 'Email me my full report';
      holder.appendChild(f);
      btn.textContent = 'Update with my latest numbers';
    });
    // If they change their numbers after opening the form, let them refresh it
    if (calc) calc.addEventListener('input', function () {
      if (holder.firstChild) btn.textContent = 'Update with my latest numbers';
    });
  });
})();

// Newsletter signup blocks (footer band and blog posts)
(function () {
  if (!AGAR_FORMS.newsletter) return;
  var spots = document.querySelectorAll('[data-newsletter]');
  Array.prototype.forEach.call(spots, function (spot) {
    var f = document.createElement('iframe');
    f.src = GHL_FORM_URL + AGAR_FORMS.newsletter;
    f.style.height = spot.getAttribute('data-height') || '230px';
    f.title = "Greg's monthly retirement note";
    f.loading = 'lazy';
    spot.appendChild(f);
    var box = spot.closest('[data-newsletter-box]');
    if (box) box.hidden = false;
  });
})();
