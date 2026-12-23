// НАЛАШТУВАННЯ
const GA_ID = '';     // напр. 'G-XXXXXXX'
const ENDPOINT = '';  // адреса сервісу форм; якщо порожньо, заявка йде через WhatsApp

function track(name) { if (window.gtag) gtag('event', name); }
function loadGA() {
  const s = document.createElement('script');
  s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.append(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date()); gtag('config', GA_ID);
}
let consent = null;
try { consent = localStorage.getItem('consent'); } catch (e) {}
if (GA_ID && consent === 'yes') loadGA();
if (GA_ID && !consent) {
  const box = document.createElement('div');
  box.className = 'consent';
  box.innerHTML = '<p>Дозволити Google Analytics для статистики відвідувань?</p><button class="btn" data-v="yes">Дозволити</button> <button class="btn alt" data-v="no">Відхилити</button>';
  box.onclick = e => {
    const v = e.target.dataset.v; if (!v) return;
    try { localStorage.setItem('consent', v); } catch (e) {}
    if (v === 'yes') loadGA();
    box.remove();
  };
  document.body.append(box);
}
document.addEventListener('click', e => {
  const a = e.target.closest('a'); if (!a) return;
  const h = a.getAttribute('href');
  if (h.startsWith('tel:')) track('click_call');
  else if (/t\.me|viber:|wa\.me/.test(h)) track('click_messenger');
});

const form = document.getElementById('form');
if (form) {
  const start = Date.now();
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const out = document.getElementById('status');
    const d = Object.fromEntries(new FormData(form));
    if (d.website || Date.now() - start < 3000) { out.textContent = 'Заявку не надіслано. Зачекайте кілька секунд і спробуйте ще раз.'; return; }
    if (d.name.trim().length < 2) { out.textContent = 'Вкажіть ім’я (щонайменше 2 літери).'; form.elements.name.focus(); return; }
    if (!/^(380\d{9}|0\d{9})$/.test(d.phone.replace(/\D/g, ''))) { out.textContent = 'Вкажіть телефон у форматі +380XXXXXXXXX або 0XXXXXXXXX.'; form.elements.phone.focus(); return; }
    if (!d.ok) { out.textContent = 'Поставте позначку про згоду на обробку даних.'; form.elements.ok.focus(); return; }
    const text = `Заявка з сайту\nІм’я: ${d.name}\nТелефон: ${d.phone}\nМісце: ${d.city}\nПослуга: ${d.service}\nОпис: ${d.text}`;
    if (!ENDPOINT) {
      out.textContent = 'Відкриваємо WhatsApp. Натисніть там «Надіслати», інакше заявка не дійде. Якщо WhatsApp не відкрився, подзвоніть.';
      track('open_whatsapp_form');
      location.href = 'https://wa.me/380987803633?text=' + encodeURIComponent(text);
      return;
    }
    const btn = form.querySelector('button'); btn.disabled = true; out.textContent = 'Надсилаємо…';
    try {
      const r = await fetch(ENDPOINT, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
      if (!r.ok) throw new Error();
      form.reset(); out.textContent = 'Заявку надіслано. Дякую!'; track('generate_lead');
    } catch (err) {
      out.textContent = 'Не вдалося надіслати. Подзвоніть: +38 098 780 36 33.';
    }
    btn.disabled = false;
  });
}
