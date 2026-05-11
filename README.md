# mc4wp-datalayer-push

Script GTM universale che intercetta il successo dell'invio AJAX di qualsiasi form **MailChimp for WordPress (mc4wp)** e pubblica un evento `newsletter_signup` nel `dataLayer`, completo di `user_data`.

---

## Funzionamento

Lo script usa tre metodi in cascata per garantire il rilevamento anche in ambienti non standard:

| Priorità | Metodo | Descrizione |
|---|---|---|
| 1 | `mc4wp_event` | Listener nativo `mc4wp.forms.on('subscribed')` — più affidabile |
| 2 | `mutation_observer` | `MutationObserver` sul div `.mc4wp-response` — fallback AJAX |
| 3 | `submit_fallback` | Listener `submit` con timeout 3s — ultimo tentativo |

Il campo `detection_method` nell'evento indica quale metodo ha fatto fire.

---

## Evento dataLayer emesso

```json
{
  "event": "newsletter_signup",
  "form_id": "mc4wp-form-2",
  "form_name": "newsletter-en",
  "detection_method": "mc4wp_event",
  "user_data": {
    "email": "mario.rossi@example.com",
    "first_name": "mario",
    "last_name": "rossi"
  }
}
```

---

## Configurazione GTM

1. Crea un nuovo tag **HTML personalizzato**
2. Incolla il contenuto di `mc4wp-datalayer-push.js`
3. Imposta il trigger su **DOM Ready** sulla/e pagina/e che contengono il form
4. Disabilita **Supporto document.write**
5. Crea un trigger **Custom Event** con nome `newsletter_signup` e usalo per GA4, Google Ads, Meta CAPI, ecc.

---

## Campi user_data

| Campo | Fonte nel form | Note |
|---|---|---|
| `email` | `input[name="EMAIL"]` | Lowercase, trimmed |
| `first_name` | `input[name="MMERGE7"]` (prima parola) | Lowercase |
| `last_name` | `input[name="MMERGE7"]` (parole restanti) | Lowercase |

> I dati vengono catturati al momento del `submit` con `useCapture: true`, prima che mc4wp resetti i campi al completamento dell'AJAX.

---

## Compatibilità

- Tutti i form `form.mc4wp-form` presenti nel DOM
- Pagine con più form mc4wp simultanei (deduplicazione per `form_id`)
- mc4wp in modalità AJAX (default) e standard
