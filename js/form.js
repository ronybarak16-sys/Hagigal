/**
 * Hagigal (חגיגל) — Contact Form Validation & Submission Handler
 * - Real-time Israeli phone, parent name, and optional child age validation in Hebrew
 * - Spam protection (honeypot + minimum interaction timing)
 * - Enforces HTTPS for external submission endpoints
 * - NEVER fakes a successful submission when no backend endpoint is configured
 * - NEVER stores PII in localStorage/sessionStorage or logs PII to console
 */
(function (global) {
  'use strict';

  const FORM_OPENED_AT = Date.now();
  const MIN_HUMAN_SUBMIT_MS = 1800;

  /**
   * Validates Israeli mobile (05X) and landline (02/03/04/08/09/07X) numbers,
   * supporting spaces, hyphens, parentheses, +972, 972, and 00972 prefixes.
   */
  function isValidIsraeliPhone(rawValue) {
    if (!rawValue) return false;
    let normalized = rawValue.replace(/[\s\-().]/g, '');

    if (normalized.startsWith('+972')) {
      normalized = normalized.slice(4);
      if (!normalized.startsWith('0')) normalized = '0' + normalized;
    } else if (normalized.startsWith('00972')) {
      normalized = normalized.slice(5);
      if (!normalized.startsWith('0')) normalized = '0' + normalized;
    } else if (normalized.startsWith('972')) {
      normalized = normalized.slice(3);
      if (!normalized.startsWith('0')) normalized = '0' + normalized;
    }

    // Mobile: 050, 051, 052, 053, 054, 055, 058 (10 digits)
    const mobileRegex = /^05[0-58]\d{7}$/;
    // Landline / VoIP: 02, 03, 04, 08, 09 (9 digits) or 07X (10 digits)
    const landlineRegex = /^(0[23489]\d{7}|07\d{8})$/;

    return mobileRegex.test(normalized) || landlineRegex.test(normalized);
  }

  function isSecureEndpoint(url) {
    if (!url) return false;
    return url.startsWith('https://') || url.startsWith('/');
  }

  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const parentNameInput = document.getElementById('parentName');
    const phoneInput = document.getElementById('phone');
    const childAgeInput = document.getElementById('childAge');
    const eventLocationInput = document.getElementById('eventLocation');
    const invitedCountInput = document.getElementById('invitedCount');
    const eventDateInput = document.getElementById('eventDate');
    const messageInput = document.getElementById('message');
    const privacyAckCheckbox = document.getElementById('privacyAck');
    const honeypotInput = document.getElementById('companyWebsite');
    const submitBtn = document.getElementById('contact-submit');
    const statusBox = document.getElementById('form-status');

    if (eventDateInput) {
      const today = new Date().toISOString().split('T')[0];
      eventDateInput.setAttribute('min', today);
    }

    function setFieldError(inputEl, errorId, message) {
      const errorEl = document.getElementById(errorId);
      if (!inputEl || !errorEl) return;

      if (message) {
        inputEl.setAttribute('aria-invalid', 'true');
        errorEl.textContent = message;
      } else {
        inputEl.removeAttribute('aria-invalid');
        errorEl.textContent = '';
      }
    }

    function validateParentName() {
      const value = parentNameInput.value.trim();
      if (!value) {
        setFieldError(parentNameInput, 'parentName-error', 'נא להזין שם הורה.');
        return false;
      }
      if (value.length < 2) {
        setFieldError(parentNameInput, 'parentName-error', 'נא להזין שם מלא תקין (לפחות 2 תווים).');
        return false;
      }
      setFieldError(parentNameInput, 'parentName-error', '');
      return true;
    }

    function validatePhone() {
      const value = phoneInput.value.trim();
      if (!value) {
        setFieldError(phoneInput, 'phone-error', 'נא להזין מספר טלפון לחזרה.');
        return false;
      }
      if (!isValidIsraeliPhone(value)) {
        setFieldError(
          phoneInput,
          'phone-error',
          'נא להזין מספר טלפון ישראלי תקין (לדוגמה: 050-1234567).'
        );
        return false;
      }
      setFieldError(phoneInput, 'phone-error', '');
      return true;
    }

    function validateChildAge() {
      const raw = childAgeInput.value.trim();
      if (!raw) {
        setFieldError(childAgeInput, 'childAge-error', '');
        return true; // Optional field
      }
      const age = Number(raw);
      if (!Number.isInteger(age) || age < 5 || age > 18) {
        setFieldError(
          childAgeInput,
          'childAge-error',
          'הפעילות מותאמת לגילאי 5 ומעלה (יש להזין מספר שלם בין 5 ל-18, או להשאיר ריק).'
        );
        return false;
      }
      setFieldError(childAgeInput, 'childAge-error', '');
      return true;
    }

    function validateInvitedCount() {
      if (!invitedCountInput) return true;
      const raw = invitedCountInput.value.trim();
      if (!raw) {
        setFieldError(invitedCountInput, 'invitedCount-error', 'נא להזין כמה ילדים מוזמנים.');
        return false;
      }
      const count = Number(raw);
      if (!Number.isInteger(count) || count < 1 || count > 500) {
        setFieldError(
          invitedCountInput,
          'invitedCount-error',
          'יש להזין מספר ילדים שלם בין 1 ל-500.'
        );
        return false;
      }
      setFieldError(invitedCountInput, 'invitedCount-error', '');
      return true;
    }

    function validateEventLocation() {
      if (!eventLocationInput) return true;
      const value = eventLocationInput.value.trim();
      if (!value) {
        setFieldError(eventLocationInput, 'eventLocation-error', 'נא להזין איפה האירוע מתקיים בארץ.');
        return false;
      }
      if (value.length < 2) {
        setFieldError(eventLocationInput, 'eventLocation-error', 'נא להזין שם עיר או יישוב תקין (לפחות 2 תווים).');
        return false;
      }
      setFieldError(eventLocationInput, 'eventLocation-error', '');
      return true;
    }

    function validatePrivacyAck() {
      if (!privacyAckCheckbox.checked) {
        setFieldError(
          privacyAckCheckbox,
          'privacyAck-error',
          'יש לאשר שקראתם את הודעת הפרטיות לפני שליחת הטופס.'
        );
        return false;
      }
      setFieldError(privacyAckCheckbox, 'privacyAck-error', '');
      return true;
    }

    function showStatus(variant, text, fallbackUrl, fallbackLabel) {
      statusBox.className = `form-status form-status--${variant}`;
      statusBox.textContent = '';
      statusBox.appendChild(document.createTextNode(text));

      if (fallbackUrl) {
        statusBox.appendChild(document.createElement('br'));
        const link = document.createElement('a');
        link.className = 'form-status__link';
        link.href = fallbackUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = fallbackLabel || 'לפתיחת ההודעה בוואטסאפ לחצו כאן';
        statusBox.appendChild(link);
      }

      statusBox.hidden = false;
    }

    function buildWhatsAppMessage(data) {
      const activityLabels = {
        sports: 'יום הולדת/ יום גיבוש ספורטיבי',
        football: 'יום הולדת כדורגל',
      };

      const lines = [
        'היי גל, הגעתי דרך האתר של חגיגל! אשמח לשמוע פרטים ולתאם אירוע:',
        `שם ההורה: ${data.parentName}`,
        `טלפון: ${data.phone}`,
      ];

      if (data.invitedCount) {
        lines.push(`כמה ילדים מוזמנים: ${data.invitedCount}`);
      }
      if (data.eventLocation) {
        lines.push(`איפה זה בארץ: ${data.eventLocation}`);
      }
      if (data.childAge) {
        lines.push(`גיל הילד/ה: ${data.childAge}`);
      }
      if (data.selectedActivity) {
        lines.push(`סוג החגיגה: ${activityLabels[data.selectedActivity] || data.selectedActivity}`);
      }
      if (data.eventDate) {
        lines.push(`תאריך משוער: ${data.eventDate}`);
      }
      if (data.message) {
        lines.push(`הודעה נוספת: ${data.message}`);
      }

      return lines.join('\n');
    }

    function hideStatus() {
      statusBox.hidden = true;
      statusBox.textContent = '';
    }

    // Real-time validation listeners
    parentNameInput.addEventListener('blur', validateParentName);
    parentNameInput.addEventListener('input', () => {
      if (parentNameInput.getAttribute('aria-invalid') === 'true') {
        validateParentName();
      }
    });

    phoneInput.addEventListener('blur', validatePhone);
    phoneInput.addEventListener('input', () => {
      if (phoneInput.getAttribute('aria-invalid') === 'true') {
        validatePhone();
      }
    });

    childAgeInput.addEventListener('blur', validateChildAge);
    childAgeInput.addEventListener('input', () => {
      if (childAgeInput.getAttribute('aria-invalid') === 'true') {
        validateChildAge();
      }
    });

    if (invitedCountInput) {
      invitedCountInput.addEventListener('blur', validateInvitedCount);
      invitedCountInput.addEventListener('input', () => {
        if (invitedCountInput.getAttribute('aria-invalid') === 'true') {
          validateInvitedCount();
        }
      });
    }

    if (eventLocationInput) {
      eventLocationInput.addEventListener('blur', validateEventLocation);
      eventLocationInput.addEventListener('input', () => {
        if (eventLocationInput.getAttribute('aria-invalid') === 'true') {
          validateEventLocation();
        }
      });
    }

    privacyAckCheckbox.addEventListener('change', validatePrivacyAck);

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      hideStatus();

      // Anti-spam checks (silent fail for bots without leaking details)
      if (honeypotInput && honeypotInput.value.trim() !== '') {
        return;
      }
      if (Date.now() - FORM_OPENED_AT < MIN_HUMAN_SUBMIT_MS) {
        showStatus(
          'error',
          'השליחה זוהתה כמהירה מדי. אנא המתינו רגע ונסו לשלוח שוב.'
        );
        return;
      }

      const validName = validateParentName();
      const validPhone = validatePhone();
      const validInvitedCount = validateInvitedCount();
      const validLocation = validateEventLocation();
      const validAge = validateChildAge();
      const validPrivacy = validatePrivacyAck();

      if (!validName || !validPhone || !validInvitedCount || !validLocation || !validAge || !validPrivacy) {
        const invalidCount = [
          validName,
          validPhone,
          validInvitedCount,
          validLocation,
          validAge,
          validPrivacy,
        ].filter((v) => !v).length;
        const firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (global.HagigalA11y) {
          global.HagigalA11y.announce(`נמצאו ${invalidCount} שדות הדורשים תיקון בטופס.`);
        }
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const content = global.HAGIGAL_CONTENT || {};
      const formConfig = content.form || {};
      const waConfig = content.whatsapp || {};
      const endpoint = (formConfig.endpoint || '').trim();

      const selectedActivity =
        typeof form.getAttribute === 'function' ? form.getAttribute('data-selected-activity') : null;

      const payload = {
        parentName: parentNameInput.value.trim(),
        phone: phoneInput.value.trim(),
        childAge: childAgeInput.value.trim() || null,
        eventLocation: eventLocationInput ? eventLocationInput.value.trim() || null : null,
        invitedCount: invitedCountInput ? invitedCountInput.value.trim() || null : null,
        selectedActivity: selectedActivity || null,
        eventDate: eventDateInput.value || null,
        message: messageInput.value.trim() || null,
        privacyAcknowledged: true,
        submittedAt: new Date().toISOString(),
      };

      // Direct WhatsApp submission mode
      if (formConfig.submitMode === 'whatsapp' || !endpoint) {
        const waDigits = (waConfig.phoneE164 || '972555081171').replace(/[^\d]/g, '');
        if (!waDigits) {
          showStatus(
            'warning',
            'לא הוגדר מספר וואטסאפ יעד בקובץ js/content.js. לא נשלחו פרטים.'
          );
          return;
        }

        const waMessage = buildWhatsAppMessage(payload);
        const waUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(waMessage)}`;

        try {
          global.open(waUrl, '_blank', 'noopener,noreferrer');
        } catch (_err) {
          // Ignore environments where window.open is unavailable; user still has the direct link below
        }

        showStatus(
          'success',
          'הפרטים הוכנו ונשלחים כעת לוואטסאפ של גל (0555081171). במידה וחלון הוואטסאפ לא נפתח, ניתן לפתוח את ההודעה בלחיצה כאן:',
          waUrl,
          'פתיחת ההודעה בוואטסאפ לגל'
        );
        return;
      }

      // Loading state for optional external HTTPS backend
      const originalBtnText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.setAttribute('aria-busy', 'true');
      submitBtn.textContent = 'שולח פנייה...';

      if (!isSecureEndpoint(endpoint)) {
        submitBtn.disabled = false;
        submitBtn.removeAttribute('aria-busy');
        submitBtn.textContent = originalBtnText;
        showStatus(
          'error',
          'שליחת הטופס נחסמה מטעמי אבטחה: יש להגדיר כתובת שרת מאובטחת (HTTPS) בקובץ ההגדרות.'
        );
        return;
      }

      try {
        const response = await fetch(endpoint, {
          method: formConfig.method || 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error('Request failed');
        }

        form.reset();
        showStatus(
          'success',
          'תודה רבה! הפרטים נשלחו בהצלחה, ונחזור אליך בהקדם לתיאום החגיגה.'
        );
      } catch (_err) {
        showStatus(
          'error',
          'אירעה שגיאה בשליחת הפנייה. ניתן לנסות שוב בעוד רגע או ליצור קשר ישירות בוואטסאפ.'
        );
      } finally {
        submitBtn.disabled = false;
        submitBtn.removeAttribute('aria-busy');
        submitBtn.textContent = originalBtnText;
      }
    });
  }

  global.HagigalForm = { initContactForm, isValidIsraeliPhone };
})(window);
