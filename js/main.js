document.getElementById('year').textContent = new Date().getFullYear();

const navToggle = document.getElementById('navToggle');
const mainNav = document.getElementById('mainNav');
navToggle.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
});

mainNav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => mainNav.classList.remove('open'));
});

const bookingForm = document.getElementById('bookingForm');
const formNote = document.getElementById('formNote');
bookingForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('name').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const topic = document.getElementById('topic').value;
  const message = document.getElementById('message').value.trim();

  const lineText = encodeURIComponent(
    `您好，我是 ${name}，聯絡電話 ${phone}，想諮詢「${topic}」。\n${message}`
  );

  formNote.textContent = '感謝您的預約！將為您導向 LINE 完成諮詢。';
  window.open(`https://line.me/ti/p/@only88061`, '_blank', 'noopener');
  bookingForm.reset();
});
