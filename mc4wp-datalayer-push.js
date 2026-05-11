(function () {
  var fired = {};

  // --- Raccolta dati utente al submit ---
  function captureUserData(form) {
    var emailRaw = (form.querySelector('[name="EMAIL"]') || {}).value || '';
    var fullName = (form.querySelector('[name="MMERGE7"]') || {}).value || '';
    var nameParts = fullName.trim().split(/\s+/);

    return {
      email:      emailRaw.trim().toLowerCase(),
      first_name: (nameParts[0] || '').toLowerCase(),
      last_name:  (nameParts.slice(1).join(' ') || '').toLowerCase()
    };
  }

  // --- Push finale al dataLayer ---
  function pushSuccess(formEl, method) {
    var formId = formEl.id || formEl.dataset.id || 'unknown';
    if (fired[formId]) return;
    fired[formId] = true;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event:            'newsletter_signup',
      form_id:          formId,
      form_name:        formEl.dataset.name || formEl.getAttribute('data-name') || '',
      detection_method: method,
      user_data:        formEl._capturedUserData || {}
    });
  }

  // --- Metodo 1: evento nativo mc4wp (copre tutti i form registrati) ---
  function tryMc4wpEvent() {
    if (window.mc4wp && window.mc4wp.forms) {
      window.mc4wp.forms.on('subscribed', function (form) {
        if (form.element) {
          pushSuccess(form.element, 'mc4wp_event');
        }
      });
      return true;
    }
    return false;
  }

  // --- Metodo 2: MutationObserver su ogni .mc4wp-response trovato ---
  function observeForm(form) {
    var responseDiv = form.querySelector('.mc4wp-response');
    if (!responseDiv) return;

    var observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (m) {
        m.addedNodes.forEach(function (node) {
          if (node.nodeType === 1) {
            if (
              node.classList.contains('mc4wp-success') ||
              (node.querySelector && node.querySelector('.mc4wp-success'))
            ) {
              pushSuccess(form, 'mutation_observer');
            }
          }
        });
      });
    });

    observer.observe(responseDiv, { childList: true, subtree: true });
  }

  // --- Metodo 3: fallback submit su ogni form ---
  function attachSubmitFallback(form) {
    form.addEventListener('submit', function () {
      setTimeout(function () {
        var formId = form.id || form.dataset.id || 'unknown';
        if (!fired[formId]) pushSuccess(form, 'submit_fallback');
      }, 3000);
    });
  }

  // --- Inizializzazione su tutti i form mc4wp presenti nel DOM ---
  function initForms() {
    var forms = document.querySelectorAll('form.mc4wp-form');
    if (!forms.length) return;

    forms.forEach(function (form) {
      // useCapture: true → cattura i campi prima che mc4wp li resetti
      form.addEventListener('submit', function () {
        form._capturedUserData = captureUserData(form);
      }, true);

      observeForm(form);
      attachSubmitFallback(form);
    });

    if (!tryMc4wpEvent()) {
      setTimeout(tryMc4wpEvent, 500);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initForms);
  } else {
    initForms();
  }
})();
