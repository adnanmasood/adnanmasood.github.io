const nav = document.querySelector('#nav');
const menu = document.querySelector('.menu-toggle');
const bar = document.querySelector('header');
const navLinks = [...nav.querySelectorAll('a'), document.querySelector('.top-contact')];
menu.hidden = false;
document.documentElement.classList.add('interactive');
const sections = navLinks.map(link => document.querySelector(link.hash));

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', event => {
  const open = !nav.classList.contains('open');
  setMenu(open);
  if (open && event.detail === 0) navLinks[0].focus();
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!bar.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

function highlightSection() {
  bar.classList.toggle('scrolled', scrollY > 6);
  let active = -1;
  const offset = bar.offsetHeight + innerHeight * .22;
  for (let i = 0; i < sections.length; i++) {
    if (sections[i].getBoundingClientRect().top <= offset) active = i;
  }
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) active = sections.length - 1;
  if (navLinks[active]?.hasAttribute('aria-current')) return;
  navLinks.forEach(link => link.removeAttribute('aria-current'));
  navLinks[active]?.setAttribute('aria-current', 'location');
}
window.addEventListener('scroll', highlightSection, {passive:true});
window.addEventListener('resize', highlightSection);
window.addEventListener('load', highlightSection);

// With JavaScript disabled, every work is still an ordinary visible link.
const filters = document.querySelector('.filters');
const cards = document.querySelectorAll('.card');
const more = document.querySelector('.more-work');
const profiles = {
  projects: ['All repositories on GitHub', 'GitHub'],
  writing: ['More essays on Medium', 'Medium'],
  research: ['Publications on Google Scholar', 'Google Scholar']
};
function filterWork(category) {
  filters.querySelectorAll('button').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.category === category));
  });
  cards.forEach(card => {
    card.hidden = category === 'featured' ? !card.hasAttribute('data-featured') : card.dataset.category !== category;
  });
  const profile = profiles[category];
  more.hidden = !profile;
  if (profile) {
    const link = more.querySelector('a');
    link.firstChild.textContent = profile[0] + ' ';
    link.href = document.querySelector('.socials [data-profile="' + profile[1] + '"]').href;
  }
}
filters.hidden = false;
filters.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) filterWork(button.dataset.category);
});
filterWork('featured');

const copy = document.querySelector('.copy');
const statusText = document.querySelector('.copy-status');
if (navigator.clipboard?.writeText) {
  copy.hidden = false;
  let reset;
  copy.addEventListener('click', async () => {
    const email = document.querySelector('a[href^="mailto:"]');
    try {
      await navigator.clipboard.writeText(email.textContent.trim());
      statusText.textContent = 'Email copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(email);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      statusText.textContent = 'Email selected. Use Copy to save it.';
    }
    clearTimeout(reset);
    reset = setTimeout(() => { statusText.textContent = ''; }, 3200);
  });
}
