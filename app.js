const businesses = [
  { name: 'Northstar Studio', type: 'Professional services', initials: 'NS', color: 'logo-lilac', revenue: '$142,800', change: '+14.2%' },
  { name: 'Juniper Goods', type: 'Retail & e-commerce', initials: 'JG', color: 'logo-mint', revenue: '$98,240', change: '+18.1%' },
  { name: 'Cobalt Systems', type: 'Technology', initials: 'CS', color: 'logo-sky', revenue: '$43,550', change: '+6.4%' }
];

const approvals = [
  { id: 'renewal', title: 'Review software renewals', company: 'Northstar Studio', detail: 'Three subscriptions totaling $1,240 are due next week. The operations assistant recommends keeping two and reviewing one.', age: '18 min ago', icon: '⌁', iconClass: '' },
  { id: 'campaign', title: 'Approve campaign draft', company: 'Juniper Goods', detail: 'A draft email campaign for returning customers is ready. Review the copy and audience before sending.', age: '42 min ago', icon: '↗', iconClass: 'blue-bg' },
  { id: 'forecast', title: 'Confirm inventory reorder', company: 'Cobalt Systems', detail: 'Stock is forecast to run low in 3 weeks. The assistant prepared a suggested reorder for your review.', age: '2 hours ago', icon: '▦', iconClass: '' }
];

const views = ['overview', 'businesses', 'approvals', 'insights'];
let toastTimer;

function businessMarkup(business) {
  return `<div class="business-row"><span class="business-logo ${business.color}">${escapeHtml(business.initials)}</span><div class="business-info"><strong>${escapeHtml(business.name)}</strong><small>${escapeHtml(business.type)}</small></div><div class="business-revenue">${escapeHtml(business.revenue)}<small>${escapeHtml(business.change)} this month</small></div></div>`;
}

function businessCardMarkup(business) {
  return `<article class="business-card" data-business-name="${escapeHtml(business.name.toLowerCase())}"><div class="business-card-head"><span class="business-logo ${business.color}">${escapeHtml(business.initials)}</span><div><h2>${escapeHtml(business.name)}</h2><p class="industry">${escapeHtml(business.type)}</p></div></div><div class="business-card-stats"><div><span>Monthly revenue</span><strong>${escapeHtml(business.revenue)}</strong></div><div><span>Growth</span><strong class="positive">${escapeHtml(business.change)}</strong></div></div><div class="assistant-status"><span class="status-dot"></span>AI workspace ready <span style="margin-left:auto;color:#929aaa">Demo data</span></div></article>`;
}

function approvalMarkup(approval, detailed = false) {
  const detail = detailed ? `<p class="approval-description">${escapeHtml(approval.detail)}</p>` : '';
  return `<div class="${detailed ? 'approval-card' : 'approval-item'}" data-approval-id="${escapeHtml(approval.id)}"><span class="approval-icon ${approval.iconClass}">${approval.icon}</span><div class="approval-info"><strong>${escapeHtml(approval.title)}</strong><small>${escapeHtml(approval.company)} · ${escapeHtml(approval.age)}</small>${detail}</div><div class="approval-actions"><button class="mini-action approve" type="button" data-decision="approved" aria-label="Approve ${escapeHtml(approval.title)}">Approve</button><button class="mini-action" type="button" data-decision="declined" aria-label="Decline ${escapeHtml(approval.title)}">Decline</button></div></div>`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function render() {
  document.getElementById('business-count').textContent = businesses.length;
  document.getElementById('metric-business-count').textContent = businesses.length;
  document.getElementById('metric-pending-count').textContent = approvals.length;
  document.getElementById('nav-pending').textContent = approvals.length;
  document.getElementById('queue-count').textContent = approvals.length;
  document.getElementById('notification-dot').hidden = approvals.length === 0;
  document.getElementById('overview-businesses').innerHTML = businesses.slice(0, 3).map(businessMarkup).join('');
  document.getElementById('business-grid').innerHTML = businesses.map(businessCardMarkup).join('');
  document.getElementById('overview-approvals').innerHTML = approvals.slice(0, 2).map((approval) => approvalMarkup(approval)).join('') || '<p class="empty-state">No pending approvals.</p>';
  document.getElementById('approval-page-list').innerHTML = approvals.map((approval) => approvalMarkup(approval, true)).join('');
  document.getElementById('approval-empty').hidden = approvals.length > 0;
  document.getElementById('business-empty').hidden = businesses.length > 0;
}

function showView(name) {
  if (!views.includes(name)) return;
  document.querySelectorAll('.view').forEach((view) => {
    const active = view.id === `view-${name}`;
    view.classList.toggle('active', active);
    view.hidden = !active;
  });
  document.querySelectorAll('.nav-link').forEach((link) => link.classList.toggle('active', link.dataset.view === name));
  const activeLink = document.querySelector(`.nav-link[data-view="${name}"]`);
  document.getElementById('breadcrumb-current').textContent = activeLink ? activeLink.textContent.trim().replace(/\s+\d+$/, '') : name[0].toUpperCase() + name.slice(1);
  window.location.hash = name;
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

function openModal() {
  const modal = document.getElementById('business-modal');
  modal.hidden = false;
  document.getElementById('business-name').focus();
}

function closeModal() {
  document.getElementById('business-modal').hidden = true;
}

document.addEventListener('click', (event) => {
  const viewButton = event.target.closest('[data-view]');
  if (viewButton) showView(viewButton.dataset.view);
  if (event.target.closest('[data-open-modal]')) openModal();
  if (event.target.closest('[data-close-modal]')) closeModal();
  const decisionButton = event.target.closest('[data-decision]');
  if (decisionButton) {
    const item = decisionButton.closest('[data-approval-id]');
    const index = approvals.findIndex((approval) => approval.id === item.dataset.approvalId);
    if (index !== -1) {
      const [approval] = approvals.splice(index, 1);
      showToast(`${approval.title} ${decisionButton.dataset.decision}. Demo only; no action was executed.`);
      render();
    }
  }
  if (event.target.id === 'business-modal') closeModal();
});

document.getElementById('business-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const name = String(formData.get('name')).trim();
  if (!name) return;
  const palette = ['logo-lilac', 'logo-mint', 'logo-sky'];
  businesses.push({ name, type: String(formData.get('type')), initials: name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase(), color: palette[(businesses.length) % palette.length], revenue: '$0', change: '0%' });
  render();
  event.currentTarget.reset();
  closeModal();
  showView('businesses');
  showToast(`${name} workspace created in this demo.`);
});

document.getElementById('global-search').addEventListener('input', (event) => {
  const query = event.target.value.trim().toLowerCase();
  const cards = [...document.querySelectorAll('.business-card')];
  cards.forEach((card) => { card.hidden = !card.dataset.businessName.includes(query); });
  document.getElementById('business-empty').hidden = cards.some((card) => !card.hidden);
  if (query) showView('businesses');
});

document.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    document.getElementById('global-search').focus();
  }
  if (event.key === 'Escape') closeModal();
});

const initialView = window.location.hash.slice(1);
render();
if (views.includes(initialView)) showView(initialView);
