const clock = document.querySelector('#clock');
const displayDate = new Intl.DateTimeFormat(undefined, {
  weekday: 'short', month: 'short', day: 'numeric',
});
const displayTime = new Intl.DateTimeFormat(undefined, {
  hour: 'numeric', minute: '2-digit',
});

function updateClock() {
  const now = new Date();
  clock.dateTime = now.toISOString();
  clock.textContent = `${displayDate.format(now).replace(',', '')}  ${displayTime.format(now)}`;
}

updateClock();
setInterval(updateClock, 1000);

const dialog = document.querySelector('#portfolio-window');
const title = document.querySelector('#window-title');
const sections = [...dialog.querySelectorAll('[data-section]')];
const dockItems = [...document.querySelectorAll('.dock a')];
const menus = [...document.querySelectorAll('.menu-list details')];
let previousFocus;

function renderSection() {
  const hash = location.hash.slice(1);
  const active = sections.find((section) => section.dataset.section === hash);
  const dockSelection = active ? dockItems.find((item) => item.hash === location.hash) : dockItems[0];

  for (const item of dockItems) {
    if (item === dockSelection) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  }

  if (!active) {
    if (dialog.open) dialog.close();
    return;
  }

  for (const section of sections) section.hidden = section !== active;
  title.textContent = active.dataset.title;

  if (!dialog.open) {
    const opener = document.activeElement;
    previousFocus = opener?.closest('details')?.querySelector('summary') || opener;
    dialog.showModal();
  }
  title.focus();
}

window.addEventListener('hashchange', renderSection);
dialog.addEventListener('close', () => {
  if (dialog.open) return;
  if (sections.some((section) => location.hash === `#${section.dataset.section}`)) {
    history.replaceState(history.state, '', location.pathname + location.search);
  }
  if (previousFocus && previousFocus !== document.body) previousFocus.focus();
  renderSection();
});
renderSection();

document.addEventListener('click', (event) => {
  const dropdown = event.target.closest('.dropdown');
  if (dropdown) dropdown.closest('details').querySelector('summary').focus();
  for (const menu of menus) {
    if (!menu.contains(event.target) || dropdown) menu.open = false;
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || dialog.open) return;
  for (const menu of menus) {
    if (menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  }
});

const themes = [...dialog.querySelectorAll('[name="theme"]')];

function setTheme(value) {
  document.documentElement.dataset.theme = value;
  for (const input of themes) input.checked = input.value === value;
}

try {
  if (localStorage.getItem('karenos-theme') === 'plum') setTheme('plum');
} catch {
  // The default appearance also works when storage is unavailable.
}

for (const input of themes) {
  input.addEventListener('change', () => {
    setTheme(input.value);
    try {
      localStorage.setItem('karenos-theme', input.value);
    } catch {
      // Keep the chosen appearance for this page even without storage.
    }
  });
}

const toast = document.querySelector('#toast');
let toastTimeout;
document.querySelector('#copy-link').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(location.origin + location.pathname);
    toast.textContent = 'Site link copied.';
  } catch {
    toast.textContent = 'Copy the site link from your address bar.';
  }
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => { toast.textContent = ''; }, 3500);
});
