// Builds the emailed calculator report from the numbers in the link
(function () {
  var q = new URLSearchParams(location.search);
  var type = q.get('type');
  function n(k) { var v = parseFloat(q.get(k)); return isFinite(v) ? v : 0; }
  function row(label, value) { return '<div class="result-row"><span>' + label + '</span><strong>' + value + '</strong></div>'; }
  function set(id, html) { var el = document.getElementById(id); if (el) el.innerHTML = html; }

  if (type === 'gap') {
    var need = n('need'), ss = n('ss'), ss2 = n('ss2'), pension = n('pension'), other = n('other');
    var yrs = Math.max(1, n('years') || 25);
    var have = ss + ss2 + pension + other;
    var gap = Math.max(0, need - have);
    var pct = need > 0 ? Math.min(100, Math.round(have / need * 100)) : 0;
    set('rep-eyebrow', 'Your income-gap report');
    set('rep-title', gap > 0 ? 'Your monthly income gap is ' + money(gap) : 'Your guaranteed income covers your spending');
    set('rep-lead', 'Here is how your guaranteed income lines up against what you plan to spend in retirement.');
    set('rep-results',
      '<h3>Your numbers</h3>' +
      row('Monthly spending in retirement', money(need)) +
      row('Your Social Security', money(ss)) +
      row("Spouse's Social Security", money(ss2)) +
      row('Pensions', money(pension)) +
      row('Other steady income', money(other)) +
      row('Total guaranteed income', money(have) + '/mo') +
      row('Share of spending covered', pct + '%') +
      '<p style="margin:18px 0 0;font-size:15px">Your monthly income gap</p><div class="result-big">' + money(gap) + '</div>' +
      row('Gap per year', money(gap * 12)) +
      row('Gap over ' + yrs + ' years', money(gap * 12 * yrs)));
    set('rep-note', 'Does not include inflation, taxes or investment growth. For illustration only.');
    set('rep-next', gap > 0 ?
      '<h2>What your gap means</h2>' +
      '<p>Your guaranteed income covers about ' + pct + '% of what you plan to spend. The other ' + money(gap) + ' a month has to come from your savings, every month, through good markets and bad.</p>' +
      '<h3>Ways people close the gap</h3><ul class="check">' +
      '<li><strong>Cover the essentials with guaranteed income.</strong> Use part of your savings to create income that pays the must-have bills no matter what the market does, and keep the rest invested and available.</li>' +
      '<li><strong>Look at Social Security timing.</strong> When you and your spouse claim can change your guaranteed income for life.</li>' +
      '<li><strong>Plan your withdrawals.</strong> A clear plan for which accounts to draw from, and when, helps your savings last through a rough market.</li>' +
      '<li><strong>Revisit the spending number.</strong> Splitting essentials from wants shows how much of the gap really has to be guaranteed.</li>' +
      '</ul><p>The right mix depends on your savings, your timeline and how much market risk you are comfortable with. Sometimes the best move is to leave things where they are.</p>'
      :
      '<h2>What this means</h2><p>Your guaranteed income covers your planned monthly spending. That puts you in a strong position: your savings can go toward growth, emergencies and the things you want to do. It is still worth checking how inflation and taxes affect the picture over time.</p>');
    document.getElementById('rep-edit').href = '/income-gap-calculator';
  } else if (type === 'cd') {
    var amt = n('amount'), cd = n('cd') / 100, mg = n('myga') / 100;
    var y = Math.max(1, Math.min(10, Math.round(n('years') || 5)));
    var tax = n('tax') / 100;
    var cdAfter = amt * Math.pow(1 + cd * (1 - tax), y);
    var mgPre = amt * Math.pow(1 + mg, y);
    var mgAfter = amt + (mgPre - amt) * (1 - tax);
    var diff = mgAfter - cdAfter;
    set('rep-eyebrow', 'Your CD vs. MYGA report');
    set('rep-title', 'Your ' + money(amt) + ' over ' + y + (y === 1 ? ' year' : ' years'));
    set('rep-lead', 'Here is how a bank CD and a multi-year guaranteed annuity (MYGA) compare after taxes, using the rates you entered.');
    set('rep-results',
      '<h3>Your numbers</h3>' +
      row('Amount', money(amt)) +
      row('CD rate (APY)', (cd * 100).toFixed(2) + '%') +
      row('MYGA rate', (mg * 100).toFixed(2) + '%') +
      row('Years', y) +
      row('Federal tax bracket', Math.round(tax * 100) + '%') +
      '<p style="margin:18px 0 6px;font-size:15px">After ' + y + (y === 1 ? ' year' : ' years') + ', after taxes</p>' +
      row('CD, taxed each year', money(cdAfter)) +
      row('MYGA, taxed at the end', money(mgAfter)) +
      row('MYGA before taxes', money(mgPre)) +
      '<p style="margin:18px 0 0;font-size:15px">Difference</p><div class="result-big">' + (diff >= 0 ? '+' : '−') + money(Math.abs(diff)) + '</div>');
    set('rep-note', "Assumes the CD's interest is taxed yearly and reinvested, and the MYGA gain is taxed once, when withdrawn as a lump sum. State taxes not included. For illustration only.");
    set('rep-next',
      '<h2>Before you choose</h2><ul class="check">' +
      '<li><strong>Compare the guaranteed yield over the whole term,</strong> not a first-year teaser rate.</li>' +
      '<li><strong>Check the surrender schedule and free-withdrawal amount.</strong> Know what it costs to get money out early.</li>' +
      '<li><strong>Look at the insurance company\'s ratings.</strong> A MYGA is backed by the insurer, not the FDIC.</li>' +
      '<li><strong>Match the term to when you will need the money.</strong></li>' +
      '</ul><p>Rates change often. On a quick call I can show you today\'s guaranteed options for your amount and term, side by side with your CD. If renewing the CD is the better move, I\'ll tell you.</p>');
    document.getElementById('rep-edit').href = '/cd-alternatives#calculator';
  } else {
    set('rep-title', 'Your report');
    set('rep-lead', 'This link is missing its numbers. Try one of the calculators below.');
    set('rep-results', '<p><a style="color:#F1D9A8" href="/income-gap-calculator">Income gap calculator</a><br><a style="color:#F1D9A8" href="/cd-alternatives#calculator">CD vs. MYGA calculator</a></p>');
  }
})();
