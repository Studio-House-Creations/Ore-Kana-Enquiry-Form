import { useMemo, useRef, useState } from 'react';
import Logo from "./assets/logo.webp";
import logo1 from "./assets/logo1.webp";
import './App.css';

const WHATSAPP_WINDOW_NAME = 'Ore Kana WhatsApp';

// Use WhatsApp's universal chat link on phones and WhatsApp Web on desktop.
function isMobileDevice() {
  const userAgent = navigator.userAgent || '';
  const isTouchMac = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;

  return (
    navigator.userAgentData?.mobile === true ||
    /Android|iPhone|iPad|iPod|IEMobile|Windows Phone/i.test(userAgent) ||
    isTouchMac
  );
}

const INITIAL_MESSAGE =
  'Hello {{name}} 👋\n\nIt was a pleasure connecting with you at YesCon. Thank you for your interest in Ore Kana Wedding Decor. Our team will get in touch with you soon.\n\nWarm regards,\nOre Kana Wedding Decor';

const COUNTRY_CODES = [
  { label: 'India', code: '+91', flag: '🇮🇳' },
  { label: 'United States', code: '+1', flag: '🇺🇸' },
  { label: 'United Kingdom', code: '+44', flag: '🇬🇧' },
  { label: 'United Arab Emirates', code: '+971', flag: '🇦🇪' },
  { label: 'Australia', code: '+61', flag: '🇦🇺' },
  { label: 'Singapore', code: '+65', flag: '🇸🇬' },
  { label: 'Canada', code: '+1', flag: '🇨🇦' },
  { label: 'Malaysia', code: '+60', flag: '🇲🇾' },
];

function BrandLogo() {
  return (
    <a className="brand" href="#top" aria-label="Ore Kana home">
      <img src={Logo} alt="Ore Kana Wedding decor company" />
    </a>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.1 11.7a8.1 8.1 0 0 1-12 7.1L4 20l1.2-4a8.1 8.1 0 1 1 14.9-4.3Z" />
      <path d="M9 8.7c.2-.4.4-.4.7-.4h.4c.2 0 .3.1.4.4l.7 1.6c.1.2.1.4-.1.6l-.5.6c-.2.2-.2.3 0 .6.5.8 1.2 1.5 2 1.9.3.2.4.2.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.5.7c.2.1.3.2.3.4 0 .3-.2 1.2-.8 1.6-.5.4-1.2.6-2 .4-.8-.2-1.8-.7-2.8-1.6-1.2-1-2.1-2.2-2.4-3.1-.4-.9-.3-1.7.1-2.3.2-.3.4-.5.6-.4Z" />
    </svg>
  );
}

function App() {
  const [form, setForm] = useState({
    name: '',
    countryCode: '+91',
    phone: '',
    message: INITIAL_MESSAGE,
  });
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [lastRecipient, setLastRecipient] = useState('');
  const whatsappWindowRef = useRef(null);
  const mobileDevice = isMobileDevice();

  const previewMessage = useMemo(() => {
    const name = form.name.trim() || 'there';
    return form.message.replace(/\{\{\s*name\s*\}\}/gi, name).trim();
  }, [form.message, form.name]);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError('');
    setStatus('');
  };

  const localNumber = form.phone.replace(/\D/g, '').replace(/^0+/, '');
  const countryDigits = form.countryCode.replace(/\D/g, '');
  const fullNumber = `${countryDigits}${localNumber}`;
  const whatsappUrl = fullNumber
    ? mobileDevice
      ? `https://wa.me/${fullNumber}?text=${encodeURIComponent(previewMessage)}`
      : `https://web.whatsapp.com/send/?phone=${fullNumber}&text=${encodeURIComponent(previewMessage)}`
    : '#whatsapp';

  // The submit control is a real link. This matters on phones: tapping the
  // wa.me universal link lets iOS/Android hand it to the installed WhatsApp app.
  const handleOpenWhatsApp = (event) => {
    setError('');
    setStatus('');

    const name = form.name.trim();
    const message = previewMessage;

    if (name.length < 2) {
      event.preventDefault();
      setError('Please enter a name with at least 2 characters.');
      return;
    }

    if (localNumber.length < 6 || localNumber.length > 14 || fullNumber.length > 15) {
      event.preventDefault();
      setError('Please enter a valid mobile number with the selected country code.');
      return;
    }

    if (!message) {
      event.preventDefault();
      setError('Please enter a message before continuing.');
      return;
    }

    if (!mobileDevice) {
      // Desktop: keep the existing reusable WhatsApp Web window.
      // Mobile deliberately keeps the real anchor navigation below so that
      // the OS can handle the wa.me universal link and launch the app.
      event.preventDefault();
      try {
        let tab = whatsappWindowRef.current;
        let reused = false;

        if (tab) {
          try {
            if (!tab.closed) {
              tab.location.href = whatsappUrl;
              tab.focus();
              reused = true;
            }
          } catch {
            // Cross-origin window references can be restricted by browsers.
          }
        }

        if (!reused) {
          tab = window.open(whatsappUrl, WHATSAPP_WINDOW_NAME);
          if (!tab) {
            setError('Your browser blocked the WhatsApp window. Allow pop-ups for this site and try again.');
            return;
          }
          whatsappWindowRef.current = tab;
          try { tab.focus(); } catch { /* Focus may be restricted by the browser. */ }
        }
      } catch {
        setError('Could not open WhatsApp Web. Please try again.');
        return;
      }
    }

    setLastRecipient(`${name} · ${form.countryCode}${localNumber}`);
    setStatus(
      mobileDevice
        ? 'Opening WhatsApp. Review the prepared message in the app and press Send, then return here for the next guest.'
        : 'Opening WhatsApp Web. Review the prepared message and press Send, then return here for the next guest.'
    );
  };

  const handleReset = () => {
    setForm({ name: '', countryCode: '+91', phone: '', message: INITIAL_MESSAGE });
    setError('');
    setStatus('Form cleared. Ready for the next contact.');
    setLastRecipient('');
  };

  return (
    <main className="page-shell" id="top">
      <header className="topbar">
        <div className="header-brand-group">
          <BrandLogo />
          <img
            className="event-logo"
            src={logo1}
            alt="YesCon 2027 — Scale. Succeed."
            width="134"
            height="134"
            decoding="async"
          />
        </div>
      </header>

      <section className="page-intro" aria-labelledby="page-title">
        <span className="intro-kicker">EVENT CONTACT DESK</span>
        <h1 id="page-title">YesCon <span>Guest Messages</span></h1>
        <p>Connect with every guest personally. Add their details and continue in WhatsApp.</p>
      </section>

      <section className="form-card" aria-labelledby="form-heading">
        <div className="card-heading">
          <div>
            <span className="card-kicker">ORE KANA · YESCON</span>
            <h2 id="form-heading">Create a WhatsApp message</h2>
            <p>Enter the guest's details below.</p>
          </div>
          <div className="card-icon"><WhatsAppIcon /></div>
        </div>

        <form onSubmit={(event) => event.preventDefault()} noValidate>
          <div className="form-grid">
            <div className="field-group">
              <label htmlFor="recipient-name">Guest name</label>
              <input
                id="recipient-name"
                name="name"
                type="text"
                placeholder="e.g. Priya Kumar"
                value={form.name}
                onChange={updateField}
                autoComplete="name"
                maxLength={80}
                required
              />
            </div>

            <div className="field-group">
              <label htmlFor="recipient-phone">WhatsApp number</label>
              <div className="phone-row">
                <div className="country-wrap">
                  <select
                    aria-label="Country calling code"
                    name="countryCode"
                    value={form.countryCode}
                    onChange={updateField}
                  >
                    {COUNTRY_CODES.map((country) => (
                      <option key={`${country.label}-${country.code}`} value={country.code}>
                        {country.flag} {country.code}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  id="recipient-phone"
                  className="phone-input"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  placeholder="98765 43210"
                  value={form.phone}
                  onChange={updateField}
                  autoComplete="tel-national"
                  maxLength={20}
                  required
                />
              </div>
              <span className="field-hint">Select the country code and enter the guest's number.</span>
            </div>
          </div>

          <div className="section-rule" />

          <div className="field-group message-group">
            <div className="label-row">
              <label htmlFor="message">Message</label>
              <span className="token-chip">{'{{name}}'} <span> = guest name</span></span>
            </div>
            <textarea
              id="message"
              name="message"
              placeholder="Write a message for the guest..."
              value={form.message}
              onChange={updateField}
              rows={5}
              maxLength={1200}
              required
            />
            <div className="textarea-meta">
              <span>Use <code>{'{{name}}'}</code> to insert the guest's name automatically.</span>
              <span>{form.message.length}/1200</span>
            </div>
          </div>

          <div className="preview-card">
            <div className="preview-title"><span className="preview-whatsapp"><WhatsAppIcon /></span> MESSAGE PREVIEW <span className="preview-live">LIVE</span></div>
            <div className="preview-bubble">{previewMessage || 'Your message preview will appear here...'}</div>
            <p>WhatsApp opens with this message. Staff reviews it and presses Send.</p>
          </div>

          {error && <div className="feedback error-feedback" role="alert">{error}</div>}
          {status && (
            <div className="feedback success-feedback" role="status">
              <span>{status}</span>
              {lastRecipient && <small>Last opened: {lastRecipient}</small>}
            </div>
          )}

          <div className="form-actions">
            <button className="clear-button" type="button" onClick={handleReset}>Clear form</button>
            <a
              className="submit-button"
              href={whatsappUrl}
              target={WHATSAPP_WINDOW_NAME}
              onClick={handleOpenWhatsApp}
              aria-label={mobileDevice ? 'Open chat in WhatsApp app' : 'Open chat in WhatsApp Web'}
            >
              <WhatsAppIcon />
              <span>{mobileDevice ? 'Open WhatsApp App' : 'Open WhatsApp Web'}</span>
              <span className="button-arrow">↗</span>
            </a>
          </div>
        </form>

        <div className="form-footnote">Ore Kana Wedding Decor · YesCon</div>
      </section>

      <footer className="page-footer">
        <span>ORE KANA</span>
        <span>Thoughtful conversations, beautifully handled.</span>
      </footer>
    </main>
  );
}

export default App;
