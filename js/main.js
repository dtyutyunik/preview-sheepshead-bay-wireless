// Sheepshead Bay Wireless concept preview: page behavior.
// The page works without this file: hours, rating, calls and the map are plain HTML.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(pointer: coarse)').matches;

/* ---------- Hours: today's row and open now, in New York time ---------- */
const HOURS = { 1: [10, 18], 2: [10, 18], 3: [10, 18], 4: [10, 18], 5: [10, 18], 6: [11, 15], 0: null };
const fmt = (h) => (h === 12 ? '12pm' : h > 12 ? `${h - 12}pm` : `${h}am`);
function nyNow() {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
  const get = (t) => p.find((x) => x.type === t)?.value;
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  return { day, mins: Number(get('hour')) * 60 + Number(get('minute')) };
}
function hours() {
  const { day, mins } = nyNow();
  document.querySelector(`.hours tr[data-day="${day}"]`)?.classList.add('is-today');
  const today = HOURS[day];
  const open = today && mins >= today[0] * 60 && mins < today[1] * 60;
  const status = document.querySelector('[data-status]');
  const pill = document.querySelector('[data-pill]');
  let text;
  if (open) text = `Open now, until ${fmt(today[1])}`;
  else if (today && mins < today[0] * 60) text = `Closed now, opens ${fmt(today[0])}`;
  else {
    let d = (day + 1) % 7;
    while (!HOURS[d]) d = (d + 1) % 7;
    const name = d === (day + 1) % 7 ? 'tomorrow' : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d];
    text = `Closed now, opens ${name} ${fmt(HOURS[d][0])}`;
  }
  if (status) { status.textContent = text; status.classList.add(open ? 'is-open' : 'is-closed'); }
  if (pill) { pill.textContent = open ? 'Open now' : 'Closed now'; pill.classList.toggle('is-open', !!open); pill.hidden = false; }
}
hours();

/* ---------- Issues accordion, linked to the 3D phone ---------- */
const issues = [...document.querySelectorAll('.issue')];
let view = null; // set once the 3D module loads
function select(name, { fromHotspot = false } = {}) {
  issues.forEach((el) => {
    const on = el.dataset.issue === name;
    el.classList.toggle('is-on', on);
    el.querySelector('.issue__btn').setAttribute('aria-expanded', String(on));
  });
  document.querySelectorAll('.hot').forEach((h) => h.classList.toggle('is-on', h.dataset.hot === name));
  view?.show(name || 'overview');
  if (fromHotspot && name && matchMedia('(max-width: 960px)').matches) {
    document.querySelector(`.issue[data-issue="${name}"]`)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  }
}
issues.forEach((el) => {
  el.querySelector('.issue__btn').addEventListener('click', () => {
    select(el.classList.contains('is-on') ? null : el.dataset.issue);
  });
});
document.querySelectorAll('.hot').forEach((h) => h.addEventListener('click', () => select(h.dataset.hot, { fromHotspot: true })));

// A link can open one issue, for example ?issue=battery
const linked = new URLSearchParams(location.search).get('issue');
if (linked && document.querySelector(`.issue[data-issue="${linked}"]`)) select(linked);

/* ---------- 3D phone: load only when the section comes near ---------- */
const stage = document.querySelector('[data-stage]');
if (stage && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(async (entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    try {
      const mod = await import('./repair-view.js');
      view = await mod.mount(stage, { reduce, mobile: touch || innerWidth < 720 });
      const current = document.querySelector('.issue.is-on')?.dataset.issue;
      view.show(current || 'overview', true);
    } catch (err) {
      // The photo fallback stays in place.
      console.warn('3D view unavailable', err);
    }
  }, { rootMargin: '600px 0px' });
  io.observe(stage);
}

/* ---------- Before and after slider ---------- */
const cmp = document.querySelector('[data-compare]');
if (cmp) {
  const range = cmp.querySelector('.compare__range');
  const set = (v) => cmp.style.setProperty('--pos', `${v}%`);
  range.addEventListener('input', () => set(range.value));
  set(range.value);
}

/* ---------- Mobile dock: shows once the hero buttons scroll away ---------- */
const dock = document.querySelector('[data-dock]');
const heroCta = document.querySelector('[data-hero-cta]');
if (dock && heroCta && 'IntersectionObserver' in window) {
  new IntersectionObserver(([e]) => dock.classList.toggle('is-shown', !e.isIntersecting && e.boundingClientRect.top < 0)).observe(heroCta);
} else dock?.classList.add('is-shown');

/* ---------- Motion: one hero moment, then quiet photo reveals ---------- */
if (!reduce) {
  (async () => {
    try {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
      gsap.registerPlugin(ScrollTrigger);

      if (!touch) {
        const { default: Lenis } = await import('lenis');
        const lenis = new Lenis({ lerp: 0.12, anchors: true });
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((t) => lenis.raf(t * 1000));
        gsap.ticker.lagSmoothing(0);
      }

      // Hero: the sign letters go up one by one, like the awning being lettered.
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.sign span', { yPercent: 60, opacity: 0, duration: 0.7, stagger: 0.05 })
        .from('.hero__photo img', { scale: 1.06, duration: 1.1 }, 0);

      // Photos below the fold open from the bottom edge, once.
      gsap.utils.toArray('.devices__photo, .tell__photo, .compare').forEach((el) => {
        gsap.from(el, {
          clipPath: 'inset(12% 0% 0% 0%)', duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        });
      });
    } catch (err) {
      console.warn('Motion library unavailable', err);
    }
  })();
}
