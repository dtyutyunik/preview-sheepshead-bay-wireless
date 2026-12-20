/* Open now badge and today's row, in New York time. The hours table reads fine without this script. */
(function () {
  // Minutes from midnight per weekday (0 = Sunday). null = closed.
  var HOURS = { 0: null, 1: [600, 1080], 2: [600, 1080], 3: [600, 1080], 4: [600, 1080], 5: [600, 1080], 6: [660, 900] };
  var DAYS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  var NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  function clock(m) { var h = Math.floor(m / 60), mm = m % 60; var ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + (mm ? ':' + String(mm).padStart(2, '0') : '') + ap; }

  function nowInNewYork() {
    var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    var get = function (t) { var p = parts.find(function (x) { return x.type === t; }); return p ? p.value : ''; };
    return { day: DAYS[get('weekday')], minutes: (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10) };
  }

  function nextOpening(n) {
    var today = HOURS[n.day];
    if (today && n.minutes < today[0]) return 'opens ' + clock(today[0]);
    for (var i = 1; i <= 7; i++) {
      var d = (n.day + i) % 7;
      if (HOURS[d]) return 'opens ' + (i === 1 ? 'tomorrow' : NAMES[d]) + ' ' + clock(HOURS[d][0]);
    }
    return '';
  }

  function update() {
    var n = nowInNewYork();
    var h = HOURS[n.day];
    var open = !!h && n.minutes >= h[0] && n.minutes < h[1];
    var text = open ? 'Open now, until ' + clock(h[1]) : 'Closed now, ' + nextOpening(n);
    document.querySelectorAll('[data-status]').forEach(function (el) {
      el.textContent = text;
      el.classList.toggle('tag--in', open);
      el.classList.toggle('tag--out', !open);
      el.hidden = false;
    });
    document.querySelectorAll('tr[data-day]').forEach(function (row) {
      var isToday = Number(row.getAttribute('data-day')) === n.day;
      row.classList.toggle('is-today', isToday);
      if (isToday) row.setAttribute('aria-current', 'date'); else row.removeAttribute('aria-current');
    });
  }

  update();
  setInterval(update, 60000);
})();
