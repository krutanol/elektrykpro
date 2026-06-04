

/* ========================================
   TELEGRAM CONFIG
======================================== */
const TG_TOKEN   = '8719151945:AAH8v6IRo9yztAoQdZY0Ac5hFzIlhcIaApQ';
const TG_CHAT_ID = '381816157';

async function sendToTelegram(data) {
  const serviceLabels = {
    wiring:    'Електропроводка',
    panel:     'Електрощиток',
    lighting:  'Освітлення',
    sockets:   'Розетки / вимикачі',
    emergency: 'Аварійний виклик',
    turnkey:   'Електрика під ключ',
    other:     'Інше',
    '':        'Не вказано',
  };

  const now = new Date().toLocaleString('uk-UA', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  const text =
    '📋 Нова заявка з сайту!\n\n' +
    '👤 Ім\'я: ' + data.name + '\n' +
    '📞 Телефон: ' + data.phone + '\n' +
    '🔧 Послуга: ' + (serviceLabels[data.service] || 'Не вказано') + '\n' +
    (data.message ? '💬 Опис: ' + data.message + '\n' : '') +
    '\n🕐 ' + now;

  const response = await fetch(
    'https://api.telegram.org/bot' + TG_TOKEN + '/sendMessage',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id:    TG_CHAT_ID,
        text:       text,
        parse_mode: 'HTML',
      }),
    }
  );

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.description || 'Telegram API error');
  }
}


/* ========================================
   HEADER SCROLL
======================================== */
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 40);
});

/* ========================================
   BURGER MENU
======================================== */
const burger   = document.getElementById('burger');
const navLinks = document.getElementById('navLinks');

burger.addEventListener('click', () => {
  burger.classList.toggle('active');
  navLinks.classList.toggle('open');
  document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    burger.classList.remove('active');
    navLinks.classList.remove('open');
    document.body.style.overflow = '';
  });
});

/* ========================================
   SCROLL-TO-TOP BUTTON
======================================== */
const scrollTopBtn = document.getElementById('scrollTop');
window.addEventListener('scroll', () => {
  scrollTopBtn.classList.toggle('show', window.scrollY > 400);
});
scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ========================================
   FADE-UP ANIMATION ON SCROLL
======================================== */
const fadeEls = document.querySelectorAll(
  '.service-card, .review-card, .price-table, .contact-card, .feature-item'
);

fadeEls.forEach(el => el.classList.add('fade-up'));

const observer = new IntersectionObserver(
  entries => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, (entry.target.dataset.delay || 0));
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
);

fadeEls.forEach((el, i) => {
  el.dataset.delay = (i % 3) * 80;
  observer.observe(el);
});

/* ========================================
   PHONE MASK
======================================== */
const phoneInput = document.getElementById('phone');
if (phoneInput) {
  phoneInput.addEventListener('input', (e) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.startsWith('38')) val = val.slice(2);
    if (val.startsWith('0') && val.length > 10) val = val.slice(0, 10);

    let formatted = '';
    if (val.length === 0) {
      formatted = '';
    } else if (val.length <= 2) {
      formatted = `+38 (0${val.replace(/^0/, '')}`;
    } else {
      const digits = val.replace(/^0/, '');
      const p1 = digits.slice(0, 2);
      const p2 = digits.slice(2, 5);
      const p3 = digits.slice(5, 7);
      const p4 = digits.slice(7, 9);
      formatted = `+38 (0${p1}`;
      if (p2) formatted += `) ${p2}`;
      if (p3) formatted += `-${p3}`;
      if (p4) formatted += `-${p4}`;
    }

    e.target.value = formatted;
  });
}

/* ========================================
   FORM VALIDATION & SUBMIT
======================================== */
const form        = document.getElementById('orderForm');
const submitBtn   = document.getElementById('submitBtn');
const formSuccess = document.getElementById('formSuccess');

function validateName(val) {
  if (!val.trim()) return "Введіть ваше ім'я";
  if (val.trim().length < 2) return "Ім'я занадто коротке";
  return '';
}

function validatePhone(val) {
  const digits = val.replace(/\D/g, '');
  if (!val.trim()) return 'Введіть номер телефону';
  if (digits.length < 10) return 'Введіть повний номер телефону';
  return '';
}

function showError(fieldId, errId, msg) {
  const field = document.getElementById(fieldId);
  const err   = document.getElementById(errId);
  if (msg) {
    field.classList.add('error');
    err.textContent = msg;
  } else {
    field.classList.remove('error');
    err.textContent = '';
  }
  return !msg;
}

// Live validation
document.getElementById('name').addEventListener('blur', (e) => {
  showError('name', 'nameError', validateName(e.target.value));
});
document.getElementById('phone').addEventListener('blur', (e) => {
  showError('phone', 'phoneError', validatePhone(e.target.value));
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const nameVal  = document.getElementById('name').value;
  const phoneVal = document.getElementById('phone').value;

  const nameOk  = showError('name',  'nameError',  validateName(nameVal));
  const phoneOk = showError('phone', 'phoneError', validatePhone(phoneVal));

  if (!nameOk || !phoneOk) return;

  // Simulate sending
   submitBtn.disabled    = true;
  submitBtn.textContent = 'Надсилання...';

  try {
    const serviceVal = document.getElementById('service').value;
    const messageVal = document.getElementById('message').value;

    await sendToTelegram({
      name:    nameVal.trim(),
      phone:   phoneVal.trim(),
      service: serviceVal,
      message: messageVal.trim(),
    });

    form.style.display = 'none';
    formSuccess.classList.add('show');

    setTimeout(() => {
      form.reset();
      form.style.display    = '';
      formSuccess.classList.remove('show');
      submitBtn.disabled    = false;
      submitBtn.textContent = 'Надіслати заявку';
    }, 6000);

  } catch (err) {
    console.error('Помилка:', err);
    submitBtn.disabled    = false;
    submitBtn.textContent = 'Надіслати заявку';
    alert('Помилка відправки. Перевірте інтернет або зателефонуйте напряму.');
  }
});

/* ========================================
   SMOOTH ACTIVE NAV HIGHLIGHT
======================================== */
const sections = document.querySelectorAll('section[id]');
const navItems = document.querySelectorAll('.nav-link');

const sectionObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navItems.forEach(link => {
          link.style.color = '';
        });
        const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
        if (active) active.style.color = 'var(--accent)';
      }
    });
  },
  { threshold: 0.4 }
);

sections.forEach(s => sectionObserver.observe(s));
