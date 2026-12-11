'use strict';
// ==========================================
// ⚙️ НАСТРОЙКИ ТАБЛО (ЧТЕНИЕ ИЗ LOCALSTORAGE)
// ==========================================
const DEFAULT_COLLECTED = 5; // Значение по умолчанию
const TARGET_AMOUNT = 250;   // Цель

// Функция для безопасного получения значения
function getStoredAmount() {
  try {
    const savedValue = localStorage.getItem('napike_collected_amount');
    if (savedValue !== null) {
      const parsed = parseFloat(savedValue);
      if (!isNaN(parsed) && parsed >= 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Не удалось прочитать localStorage:', e);
  }
  return DEFAULT_COLLECTED;
}

let COLLECTED_AMOUNT = getStoredAmount();

// Функция обновления табло
function updateScoreboard() {
  const collectedEl = document.getElementById('collected-num');
  const targetEl = document.getElementById('target-num');
  const fillEl = document.getElementById('progress-fill');
  const percentEl = document.getElementById('progress-percent');

  if (!collectedEl || !targetEl || !fillEl || !percentEl) {
    console.error('Элементы табло не найдены');
    return;
  }

  // Выводим текст, заменяя точку на запятую
  collectedEl.textContent = String(COLLECTED_AMOUNT).replace('.', ',');
  targetEl.textContent = String(TARGET_AMOUNT);

  // Считаем процент
  let percent = (COLLECTED_AMOUNT / TARGET_AMOUNT) * 100;
  if (percent > 100) percent = 100;
  if (percent < 0) percent = 0;

  // Применяем ширину и текст
  fillEl.style.width = percent + '%';
  percentEl.textContent = Math.round(percent) + '%';
}

// Запуск отрисовки при загрузке
updateScoreboard();

// Слушаем изменения localStorage (если открыто 2 вкладки на одном устройстве)
window.addEventListener('storage', (e) => {
  if (e.key === 'napike_collected_amount') {
    COLLECTED_AMOUNT = getStoredAmount();
    updateScoreboard();
  }
});

// Блок визуализации показываем, только если картинки уже лежат в папке
(function(){
  const sec = document.getElementById('viz');
  if (!sec) return;
  const imgs = Array.from(sec.querySelectorAll('img'));
  if (!imgs.length) return;
  let left = imgs.length, shown = 0;
  imgs.forEach(img => {
    const probe = new Image();
    probe.onload = () => { shown++; done(); };
    probe.onerror = () => { img.remove(); done(); };
    probe.src = img.getAttribute('src');
  });
  function done(){
    if (--left === 0 && shown > 0) {
      sec.hidden = false;
      const cap = sec.querySelector('.viz__caption');
      if (cap && shown === 1) cap.style.display = 'none';
    }
  }
})();

// Заглушка кнопки ROUNDS (вынесена из inline-обработчика: на хостинге CSP)
const roundsBtn = document.getElementById('rounds-btn');
if (roundsBtn) {
  roundsBtn.addEventListener('click', (e) => {
    e.preventDefault();
    alert('Ссылка на страницу сделки Rounds будет добавлена позднее.');
  });
}

// ОСТАЛЬНОЙ ФУНКЦИОНАЛ
const progress = document.getElementById('progress');
let ticking = false;
window.addEventListener('scroll', () => {
  if (!ticking) {
    window.requestAnimationFrame(() => {
      const h = document.documentElement;
      const scrolled = h.scrollTop / (h.scrollHeight - h.clientHeight);
      progress.style.width = (scrolled * 100) + '%';
      ticking = false;
    });
    ticking = true;
  }
}, {passive:true});

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, {threshold: 0.08, rootMargin: '0px 0px -60px 0px'});

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

if (!CSS.supports('scroll-behavior', 'smooth')) {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({behavior: 'smooth', block: 'start'});
      }
    });
  });
}
