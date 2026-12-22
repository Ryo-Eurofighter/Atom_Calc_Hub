(function () {
  const DRAFTS_STORAGE_KEY = 'hub_drafts';
  const ACTIVE_TAB_KEY = 'hub_active_tab';
  const THEME_KEY = 'ads_dark_theme';
  const SNOW_KEY = 'ads_snow_enabled';

  const CALC_META = {
    bitovki: { label: 'Бытовки / БК', short: 'Бытовки', frameId: 'frame_bitovki' },
    econom:  { label: 'Эконом Щёлково', short: 'Щёлково', frameId: 'frame_econom' },
    svai:    { label: 'Сваи', short: 'Сваи', frameId: 'frame_svai' }
  };

  const MOON_SVG = '<svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  const SUN_SVG = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const SNOW_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/><line x1="19.07" y1="4.93" x2="4.93" y2="19.07"/><polyline points="9 4 12 7 15 4"/><polyline points="15 20 12 17 9 20"/><polyline points="4 9 7 12 4 15"/><polyline points="20 15 17 12 20 9"/></svg>';

  let activeCalc = localStorage.getItem(ACTIVE_TAB_KEY);
  if (!CALC_META[activeCalc]) activeCalc = 'bitovki';

  let snowEnabled = true;
  let isDarkTheme = true;

  // Текущие живые сводки из iframe
  const liveStatus = {
    bitovki: { ready: false, total: 0, hasData: false, state: null },
    econom:  { ready: false, total: 0, hasData: false, state: null },
    svai:    { ready: false, total: 0, hasData: false, state: null }
  };

  let pendingSaveSnapshot = null;
  let pendingLoadDraft = null;
  let afterSaveCallback = null;
  const selectedDraftIds = new Set();

  function formatRub(val) {
    return `${Math.round(Number(val) || 0).toLocaleString('ru-RU')} ₽`;
  }

  function formatCompactRub(val) {
    const n = Number(val) || 0;
    if (n <= 0) return '';
    if (n >= 1000) return `${Math.round(n / 1000)}k`;
    return `${Math.round(n)}`;
  }

  function formatDateTime(iso) {
    try {
      return new Date(iso).toLocaleString('ru-RU', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
    } catch {
      return iso || '';
    }
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[ch]);
  }

  let toastTimer = null;
  function showToast(text) {
    const el = document.getElementById('hub_toast');
    el.textContent = text;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2300);
  }

  function postToFrame(calcId, payload) {
    const frame = document.getElementById(CALC_META[calcId]?.frameId);
    if (!frame || !frame.contentWindow) return;
    frame.contentWindow.postMessage({ source: 'atom-hub', ...payload }, '*');
  }

  function broadcastToAll(payload) {
    Object.keys(CALC_META).forEach(calcId => postToFrame(calcId, payload));
  }

  /* ТЕМА И СНЕГ */
  function applyTheme(dark) {
    isDarkTheme = Boolean(dark);
    document.body.classList.toggle('dark-theme', isDarkTheme);
    const btn = document.getElementById('hub_theme_btn');
    btn.innerHTML = isDarkTheme ? SUN_SVG : MOON_SVG;
    btn.title = isDarkTheme ? 'Включить светлую тему' : 'Включить тёмную тему';
    localStorage.setItem(THEME_KEY, isDarkTheme ? '1' : '0');
    broadcastToAll({ type: 'set-theme', isDark: isDarkTheme });
  }

  function applySnow(enabled) {
    snowEnabled = Boolean(enabled);
    const btn = document.getElementById('hub_snow_btn');
    btn.innerHTML = SNOW_SVG;
    btn.classList.toggle('snow-active', snowEnabled);
    btn.title = snowEnabled ? 'Выключить снег' : 'Включить снег';
    localStorage.setItem(SNOW_KEY, snowEnabled ? '1' : '0');
    broadcastToAll({ type: 'set-snow', enabled: snowEnabled });
  }

  /* ПЕРЕКЛЮЧЕНИЕ ВКЛАДОК */
  function switchTab(calcId) {
    if (!CALC_META[calcId]) return;
    activeCalc = calcId;
    localStorage.setItem(ACTIVE_TAB_KEY, calcId);

    document.querySelectorAll('.hub-tab').forEach(btn => {
      const isActive = btn.dataset.calc === calcId;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    Object.keys(CALC_META).forEach(id => {
      const frame = document.getElementById(CALC_META[id].frameId);
      if (frame) frame.classList.toggle('active', id === calcId);
    });
  }

  function updateTabBadge(calcId) {
    const info = liveStatus[calcId];
    const badge = document.getElementById(`badge_${calcId}`);
    if (!badge || !info) return;
    if (info.hasData || info.total > 0) {
      badge.hidden = false;
      badge.textContent = info.total > 0 ? formatCompactRub(info.total) : '•';
      badge.title = info.total > 0
        ? `Есть расчёт: ${formatRub(info.total)}`
        : 'Есть введённые данные';
    } else {
      badge.hidden = true;
      badge.textContent = '';
    }
  }

  /* ХРАНИЛИЩЕ ЗАЯВОК (ЧЕРНОВИКОВ) */
  function loadDrafts() {
    try {
      const raw = localStorage.getItem(DRAFTS_STORAGE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  function saveDrafts(list) {
    localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(list));
    updateDraftsCountBadge(list.length);
  }

  function updateDraftsCountBadge(count) {
    const n = count !== undefined ? count : loadDrafts().length;
    document.getElementById('drafts_count').textContent = String(n);
    const head = document.getElementById('drafts_head_count');
    if (head) head.textContent = String(n);
  }

  function openModal(id) {
    document.getElementById(id)?.classList.add('active');
  }

  function closeModal(id) {
    document.getElementById(id)?.classList.remove('active');
  }

  function guessDefaultTitle(calcId, total) {
    const meta = CALC_META[calcId];
    const info = liveStatus[calcId];
    const st = info?.state || {};
    let clientHint = '';
    if (calcId === 'bitovki') clientHint = st.fields?.client_name || '';
    else if (calcId === 'econom') clientHint = st.clientName || '';
    else if (calcId === 'svai') clientHint = st.fields?.object_name ? `Объект ${st.fields.object_name}` : '';
    if (clientHint.trim()) return `${clientHint.trim()} (${meta.short})`;
    return `${meta.label} — ${formatRub(total)}`;
  }

  /* СОХРАНЕНИЕ ЗАЯВКИ */
  function openSaveDraftModal(calcId = activeCalc, onSaved = null) {
    afterSaveCallback = onSaved;
    const info = liveStatus[calcId];
    pendingSaveSnapshot = {
      calcType: calcId,
      total: info.total || 0,
      state: info.state ? JSON.parse(JSON.stringify(info.state)) : null
    };

    const metaBox = document.getElementById('save_meta');
    metaBox.innerHTML = `
      <div><strong>Калькулятор:</strong> ${escapeHtml(CALC_META[calcId].label)}</div>
      <div><strong>Итоговая сумма:</strong> ${escapeHtml(formatRub(pendingSaveSnapshot.total))}</div>
      <div><strong>Дата/время:</strong> ${escapeHtml(formatDateTime(new Date().toISOString()))}</div>
    `;

    const input = document.getElementById('draft_title_input');
    input.value = guessDefaultTitle(calcId, pendingSaveSnapshot.total);
    openModal('modal_save');
    setTimeout(() => { input.focus(); input.select(); }, 30);
  }

  function confirmSaveDraft() {
    if (!pendingSaveSnapshot) return;
    if (!pendingSaveSnapshot.state) {
      showToast('Калькулятор ещё не загрузился');
      return;
    }
    const rawTitle = document.getElementById('draft_title_input').value.trim();
    const title = rawTitle || guessDefaultTitle(pendingSaveSnapshot.calcType, pendingSaveSnapshot.total);

    const draft = {
      id: `drf_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      title,
      calcType: pendingSaveSnapshot.calcType,
      total: Math.round(Number(pendingSaveSnapshot.total) || 0),
      createdAt: new Date().toISOString(),
      state: pendingSaveSnapshot.state
    };

    const list = loadDrafts();
    list.unshift(draft);
    saveDrafts(list);

    closeModal('modal_save');
    showToast(`Заявка сохранена: ${title}`);

    const cb = afterSaveCallback;
    afterSaveCallback = null;
    pendingSaveSnapshot = null;
    if (typeof cb === 'function') cb();
  }

  /* МОИ ЗАЯВКИ И МАССОВОЕ УДАЛЕНИЕ */
  function getFilteredDrafts() {
    const q = (document.getElementById('drafts_search')?.value || '').trim().toLowerCase();
    const list = loadDrafts();
    if (!q) return list;
    return list.filter(d => {
      const label = CALC_META[d.calcType]?.label || '';
      return d.title.toLowerCase().includes(q) || label.toLowerCase().includes(q);
    });
  }

  function syncSelectionUI(visibleList) {
    const delBtn = document.getElementById('btn_delete_selected');
    const selCountEl = document.getElementById('selected_count');
    const selectAllChk = document.getElementById('chk_select_all');
    const selectAllLbl = document.getElementById('select_all_label');

    const count = selectedDraftIds.size;
    selCountEl.textContent = String(count);
    delBtn.hidden = count === 0;

    if (visibleList.length === 0) {
      selectAllChk.checked = false;
      selectAllChk.indeterminate = false;
      selectAllLbl.textContent = 'Выбрать все';
      return;
    }

    const selectedVisible = visibleList.filter(d => selectedDraftIds.has(d.id)).length;
    selectAllChk.checked = selectedVisible === visibleList.length;
    selectAllChk.indeterminate = selectedVisible > 0 && selectedVisible < visibleList.length;
    selectAllLbl.textContent = selectAllChk.checked ? 'Сбросить выделение' : 'Выбрать все';
  }

  function renderDraftsList() {
    const container = document.getElementById('drafts_list');
    const all = loadDrafts();
    updateDraftsCountBadge(all.length);

    // Очистка удалённых id из выделения
    const validIds = new Set(all.map(d => d.id));
    Array.from(selectedDraftIds).forEach(id => {
      if (!validIds.has(id)) selectedDraftIds.delete(id);
    });

    const visible = getFilteredDrafts();
    syncSelectionUI(visible);

    if (visible.length === 0) {
      container.innerHTML = `<div class="drafts-empty">${
        all.length === 0
          ? 'Сохранённых заявок пока нет. Нажмите «Сохранить заявку» на верхней панели.'
          : 'Ничего не найдено по запросу.'
      }</div>`;
      return;
    }

    container.innerHTML = visible.map(d => {
      const meta = CALC_META[d.calcType] || { label: d.calcType };
      const checked = selectedDraftIds.has(d.id) ? 'checked' : '';
      return `
        <div class="draft-row" data-id="${escapeHtml(d.id)}">
          <input type="checkbox" class="draft-chk" data-id="${escapeHtml(d.id)}" ${checked} aria-label="Выбрать заявку">
          <div class="draft-main" data-load-id="${escapeHtml(d.id)}" title="Нажмите, чтобы загрузить заявку в калькулятор">
            <div class="draft-title">${escapeHtml(d.title)}</div>
            <div class="draft-meta">
              <span class="draft-tag ${escapeHtml(d.calcType)}">${escapeHtml(meta.label)}</span>
              <span>${escapeHtml(formatDateTime(d.createdAt))}</span>
            </div>
          </div>
          <div class="draft-sum">${escapeHtml(formatRub(d.total))}</div>
        </div>
      `;
    }).join('');
  }

  function openDraftsModal() {
    renderDraftsList();
    openModal('modal_drafts');
  }

  function applyDraftToCalc(draft) {
    if (!draft || !CALC_META[draft.calcType]) return;
    switchTab(draft.calcType);
    postToFrame(draft.calcType, { type: 'load-state', state: draft.state });
    closeModal('modal_drafts');
    showToast(`Загружено: ${draft.title}`);
  }

  function requestLoadDraft(draftId) {
    const draft = loadDrafts().find(d => d.id === draftId);
    if (!draft) return;
    const targetInfo = liveStatus[draft.calcType];
    if (targetInfo && targetInfo.hasData) {
      pendingLoadDraft = draft;
      document.getElementById('unsaved_text').innerHTML =
        `В калькуляторе <strong>«${escapeHtml(CALC_META[draft.calcType].label)}»</strong> сейчас есть расчёт ` +
        `(${escapeHtml(formatRub(targetInfo.total))}). Заменить его заявкой ` +
        `<strong>«${escapeHtml(draft.title)}»</strong>?`;
      openModal('modal_unsaved');
      return;
    }
    applyDraftToCalc(draft);
  }

  function openDeleteConfirmModal() {
    const list = loadDrafts().filter(d => selectedDraftIds.has(d.id));
    if (list.length === 0) return;

    document.getElementById('del_total_count').textContent = String(list.length);
    document.getElementById('delete_preview_list').innerHTML = list.map(d => {
      const meta = CALC_META[d.calcType]?.label || d.calcType;
      return `
        <div class="del-preview-item">
          <strong>${escapeHtml(d.title)}</strong>
          <span>${escapeHtml(meta)} · ${escapeHtml(formatRub(d.total))} · ${escapeHtml(formatDateTime(d.createdAt))}</span>
        </div>
      `;
    }).join('');

    openModal('modal_confirm_delete');
  }

  function confirmMassDelete() {
    const count = selectedDraftIds.size;
    if (count === 0) {
      closeModal('modal_confirm_delete');
      return;
    }
    const remaining = loadDrafts().filter(d => !selectedDraftIds.has(d.id));
    selectedDraftIds.clear();
    saveDrafts(remaining);
    closeModal('modal_confirm_delete');
    renderDraftsList();
    showToast(`Удалено заявок: ${count}`);
  }

  /* СЛУШАТЕЛЬ СООБЩЕНИЙ ОТ IFRAME */
  window.addEventListener('message', (event) => {
    const data = event.data;
    if (!data || data.source !== 'atom-calc' || !CALC_META[data.calcId]) return;

    if (data.type === 'ready') {
      liveStatus[data.calcId].ready = true;
      postToFrame(data.calcId, { type: 'set-theme', isDark: isDarkTheme });
      postToFrame(data.calcId, { type: 'set-snow', enabled: snowEnabled });
      return;
    }

    if (data.type === 'state-update') {
      liveStatus[data.calcId].total = Number(data.total) || 0;
      liveStatus[data.calcId].hasData = Boolean(data.hasData);
      liveStatus[data.calcId].state = data.state || null;
      updateTabBadge(data.calcId);
    }
  });

  /* ИНИЦИАЛИЗАЦИЯ СОБЫТИЙ */
  document.querySelectorAll('.hub-tab').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.calc));
  });

  document.getElementById('hub_theme_btn').addEventListener('click', () => applyTheme(!isDarkTheme));
  document.getElementById('hub_snow_btn').addEventListener('click', () => applySnow(!snowEnabled));

  document.getElementById('btn_save_draft').addEventListener('click', () => openSaveDraftModal(activeCalc));
  document.getElementById('btn_confirm_save').addEventListener('click', confirmSaveDraft);
  document.getElementById('draft_title_input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') confirmSaveDraft();
  });

  document.getElementById('btn_open_drafts').addEventListener('click', openDraftsModal);
  document.getElementById('drafts_search').addEventListener('input', renderDraftsList);

  document.getElementById('chk_select_all').addEventListener('change', (e) => {
    const visible = getFilteredDrafts();
    if (e.target.checked) {
      visible.forEach(d => selectedDraftIds.add(d.id));
    } else {
      visible.forEach(d => selectedDraftIds.delete(d.id));
    }
    renderDraftsList();
  });

  document.getElementById('drafts_list').addEventListener('click', (e) => {
    const chk = e.target.closest('.draft-chk');
    if (chk) {
      const id = chk.dataset.id;
      if (chk.checked) selectedDraftIds.add(id);
      else selectedDraftIds.delete(id);
      syncSelectionUI(getFilteredDrafts());
      return;
    }
    const loader = e.target.closest('[data-load-id]');
    if (loader) {
      requestLoadDraft(loader.dataset.loadId);
    }
  });

  document.getElementById('btn_delete_selected').addEventListener('click', openDeleteConfirmModal);
  document.getElementById('btn_confirm_delete').addEventListener('click', confirmMassDelete);

  document.getElementById('btn_unsaved_save_open').addEventListener('click', () => {
    const draft = pendingLoadDraft;
    pendingLoadDraft = null;
    closeModal('modal_unsaved');
    if (!draft) return;
    openSaveDraftModal(draft.calcType, () => applyDraftToCalc(draft));
  });

  document.getElementById('btn_unsaved_overwrite').addEventListener('click', () => {
    const draft = pendingLoadDraft;
    pendingLoadDraft = null;
    closeModal('modal_unsaved');
    if (draft) applyDraftToCalc(draft);
  });

  document.getElementById('btn_reset_active').addEventListener('click', () => {
    const meta = CALC_META[activeCalc];
    if (!confirm(`Сбросить расчёт в «${meta.label}»?`)) return;
    postToFrame(activeCalc, { type: 'reset' });
    showToast(`Сброшено: ${meta.label}`);
  });

  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
  });

  document.querySelectorAll('.hub-modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.classList.remove('active');
    });
  });

  // Стартовое состояние темы, снега, вкладки и счётчика
  const savedTheme = localStorage.getItem(THEME_KEY);
  applyTheme(savedTheme === null ? true : savedTheme === '1');
  const savedSnow = localStorage.getItem(SNOW_KEY);
  applySnow(savedSnow === null ? true : savedSnow === '1');
  switchTab(activeCalc);
  updateDraftsCountBadge();
})();
