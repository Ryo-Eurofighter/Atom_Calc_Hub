/**
 * Общий мост связи между iframe калькулятора и страницей-хабом (postMessage).
 * Работает и на GitHub Pages / Vercel, и локально по http:// или file://.
 */
(function () {
  const inHub = window.parent && window.parent !== window;
  if (inHub) {
    document.documentElement.classList.add('in-hub');
  }

  let adapter = null;
  let notifyTimer = null;

  function post(type, payload) {
    if (!inHub) return;
    try {
      window.parent.postMessage({ source: 'atom-calc', type, ...payload }, '*');
    } catch (e) {
      // ignore
    }
  }

  function pushSummary(immediate) {
    if (!adapter) return;
    const send = () => {
      try {
        const total = Number(adapter.getTotal ? adapter.getTotal() : 0) || 0;
        const hasData = Boolean(adapter.hasData ? adapter.hasData() : total > 0);
        const state = adapter.getState ? adapter.getState() : null;
        post('state-update', {
          calcId: adapter.calcId,
          total,
          hasData,
          state
        });
      } catch (e) {
        console.warn('[calc-bridge] pushSummary error:', e);
      }
    };
    if (immediate) {
      if (notifyTimer) clearTimeout(notifyTimer);
      send();
      return;
    }
    if (notifyTimer) clearTimeout(notifyTimer);
    notifyTimer = setTimeout(send, 80);
  }

  window.addEventListener('message', (event) => {
    const data = event.data;
    if (!data || data.source !== 'atom-hub' || !adapter) return;

    switch (data.type) {
      case 'set-theme':
        if (typeof adapter.applyTheme === 'function') {
          adapter.applyTheme(Boolean(data.isDark));
        }
        break;
      case 'set-snow':
        if (typeof adapter.applySnow === 'function') {
          adapter.applySnow(Boolean(data.enabled));
        }
        break;
      case 'request-snapshot':
        post('snapshot', {
          calcId: adapter.calcId,
          requestId: data.requestId || null,
          total: Number(adapter.getTotal ? adapter.getTotal() : 0) || 0,
          hasData: Boolean(adapter.hasData ? adapter.hasData() : false),
          state: adapter.getState ? adapter.getState() : null
        });
        break;
      case 'load-state':
        if (typeof adapter.loadState === 'function') {
          adapter.loadState(data.state);
          pushSummary(true);
        }
        break;
      case 'reset':
        if (typeof adapter.reset === 'function') {
          adapter.reset();
          pushSummary(true);
        }
        break;
      default:
        break;
    }
  });

  window.CalcBridge = {
    inHub,
    init(cfg) {
      adapter = cfg;
      post('ready', { calcId: cfg.calcId });
      pushSummary(true);
    },
    notifyChange(immediate) {
      pushSummary(Boolean(immediate));
    }
  };
})();
