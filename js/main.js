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

/* ---------- 預約時段 ---------- */
const LINE_ID = '@only88061';
const BOOKING_RULES = {
  startHour: 10,
  endHour: 20,
  workDays: [1, 2, 3, 4, 5],
  leadHours: 2,
  daysAhead: 14
};

const TAIPEI_OFFSET = 8 * 60 * 60 * 1000;
const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

// 以台灣時間產生可預約的日期與時段
function generateOpenDays() {
  const now = Date.now();
  const earliest = now + BOOKING_RULES.leadHours * 60 * 60 * 1000;
  const taipeiNow = new Date(now + TAIPEI_OFFSET);
  const year = taipeiNow.getUTCFullYear();
  const month = taipeiNow.getUTCMonth();
  const date = taipeiNow.getUTCDate();
  const days = [];

  for (let offset = 0; offset <= BOOKING_RULES.daysAhead; offset += 1) {
    const day = new Date(Date.UTC(year, month, date + offset));
    const weekday = day.getUTCDay();
    if (!BOOKING_RULES.workDays.includes(weekday)) continue;

    const slots = [];
    for (let hour = BOOKING_RULES.startHour; hour < BOOKING_RULES.endHour; hour += 1) {
      const utc = Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), hour - 8);
      if (utc < earliest) continue;
      slots.push({
        value: `${String(hour).padStart(2, '0')}:00–${String(hour + 1).padStart(2, '0')}:00`,
        label: `${String(hour).padStart(2, '0')}:00–${String(hour + 1).padStart(2, '0')}:00`
      });
    }

    if (slots.length) {
      days.push({
        label: `${day.getUTCMonth() + 1}/${day.getUTCDate()} 週${WEEKDAYS[weekday]}`,
        full: `${day.getUTCFullYear()}/${String(day.getUTCMonth() + 1).padStart(2, '0')}/${String(day.getUTCDate()).padStart(2, '0')}（週${WEEKDAYS[weekday]}）`,
        slots
      });
    }
  }
  return days;
}

const dateStrip = document.getElementById('dateStrip');
const slotGrid = document.getElementById('slotGrid');
const slotEmpty = document.getElementById('slotEmpty');
const openDays = generateOpenDays();

let selectedDay = openDays[0] || null;
let selectedSlot = null;
let selectedMeet = '公司面談';

function renderSlots() {
  slotGrid.innerHTML = '';
  if (!selectedDay) return;
  selectedDay.slots.forEach(slot => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'slot-option';
    button.textContent = slot.label;
    if (selectedSlot === slot.value) button.classList.add('is-active');
    button.addEventListener('click', () => {
      selectedSlot = slot.value;
      renderSlots();
    });
    slotGrid.appendChild(button);
  });
}

function renderDays() {
  dateStrip.innerHTML = '';
  openDays.forEach(day => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'date-option';
    button.textContent = day.label;
    if (selectedDay === day) button.classList.add('is-active');
    button.addEventListener('click', () => {
      selectedDay = day;
      selectedSlot = null;
      renderDays();
      renderSlots();
    });
    dateStrip.appendChild(button);
  });
}

if (openDays.length) {
  renderDays();
  renderSlots();
} else {
  slotEmpty.hidden = false;
}

document.getElementById('meetGrid').addEventListener('click', (e) => {
  const option = e.target.closest('.meet-option');
  if (!option) return;
  document.querySelectorAll('.meet-option').forEach(el => el.classList.remove('is-active'));
  option.classList.add('is-active');
  selectedMeet = option.dataset.meet;
});

// 諮詢項目可複選
const intentGroup = document.getElementById('intentGroup');
intentGroup.addEventListener('click', (e) => {
  const chip = e.target.closest('.chip');
  if (chip) chip.classList.toggle('is-active');
});

// 急迫程度單選
const urgencyGroup = document.getElementById('urgencyGroup');
urgencyGroup.addEventListener('click', (e) => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  const active = chip.classList.contains('is-active');
  urgencyGroup.querySelectorAll('.chip').forEach(el => el.classList.remove('is-active'));
  if (!active) chip.classList.add('is-active');
});

/* ---------- 送出預約：帶入 LINE 訊息 ---------- */
const bookingForm = document.getElementById('bookingForm');
const formNote = document.getElementById('formNote');

bookingForm.addEventListener('submit', (e) => {
  e.preventDefault();

  if (!selectedSlot) {
    formNote.textContent = '請先選擇預約時段。';
    document.getElementById('dateStrip').scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  const intents = [...intentGroup.querySelectorAll('.chip.is-active')].map(el => el.dataset.value);
  if (!intents.length) {
    formNote.textContent = '請至少選擇一項諮詢需求。';
    intentGroup.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  const name = document.getElementById('name').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const email = document.getElementById('email').value.trim();
  const message = document.getElementById('message').value.trim();
  const urgency = urgencyGroup.querySelector('.chip.is-active')?.dataset.value || '';

  const lines = [
    '【網站預約】',
    `姓名：${name}`,
    `電話：${phone}`
  ];
  if (email) lines.push(`Email：${email}`);
  lines.push(
    `時段：${selectedDay.full} ${selectedSlot}`,
    `見面方式：${selectedMeet}`,
    `諮詢需求：${intents.join('、')}`
  );
  if (urgency) lines.push(`預計時程：${urgency}`);
  if (message) lines.push(`需求說明：${message}`);

  const text = encodeURIComponent(lines.join('\n'));
  formNote.textContent = '正在開啟 LINE，請按傳送完成預約。';
  window.open(`https://line.me/R/oaMessage/${LINE_ID}/?${text}`, '_blank', 'noopener');
});
