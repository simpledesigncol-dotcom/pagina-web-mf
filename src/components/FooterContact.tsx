import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Instagram } from 'lucide-react';
import {
  CONTACT_CHANNEL_CONFIG,
  CONTACT_INTENTS,
  SITE_COPY,
  SOCIAL_LINKS,
  isValidEmail,
  isValidPhone,
} from '../data/content';
import { trackEvent } from '../utils/analytics';
import { playMarkerSlash, playStampThunk } from '../utils/soundEngine';
import { MalaFamaLogo } from './BrandMarks';
import { TachonCharacter } from './TachonCharacter';

interface FooterContactProps {
  sourceProject?: string | null;
  onClearSourceProject?: () => void;
  openTrigger?: number;
}

export const FooterContact: React.FC<FooterContactProps> = ({
  sourceProject = null,
  onClearSourceProject,
  openTrigger = 0,
}) => {
  const prefersReduced = useReducedMotion();

  const [selectedIntent, setSelectedIntent] = useState<string | null>(null);
  const [hoveredIntent, setHoveredIntent] = useState<string | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const [composerOpen, setComposerOpen] = useState(
    openTrigger > 0 || Boolean(sourceProject)
  );
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [botField, setBotField] = useState('');

  const [validationError, setValidationError] = useState('');
  const [submitState, setSubmitState] = useState<
    'idle' | 'submitting' | 'sent' | 'error'
  >('idle');
  const [slowPending, setSlowPending] = useState(false);
  const [serverError, setServerError] = useState('');
  const [referenceId, setReferenceId] = useState<string | null>(null);

  const formContainerRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const activeOption =
    CONTACT_INTENTS.find((opt) => opt.value === selectedIntent) ?? null;

  const selectedIndex = CONTACT_INTENTS.findIndex(
    (opt) => opt.value === selectedIntent
  );
  const visualFocusIndex =
    hoveredIndex !== null ? hoveredIndex : selectedIndex >= 0 ? selectedIndex : null;
  const hasCharacterReaction = visualFocusIndex !== null || submitState === 'sent';

  const tachonLookOffset = {
    x: -0.85,
    y: visualFocusIndex !== null ? -0.65 + visualFocusIndex * 0.42 : -0.15,
  };

  useEffect(() => {
    if (openTrigger > 0 || sourceProject) {
      setComposerOpen(true);
      const t = window.setTimeout(() => {
        nameInputRef.current?.focus({ preventScroll: true });
      }, 240);
      return () => window.clearTimeout(t);
    }
  }, [openTrigger, sourceProject]);

  const focusFormMobileAware = () => {
    window.setTimeout(() => {
      if (window.innerWidth < 1024) {
        formContainerRef.current?.scrollIntoView({
          behavior: prefersReduced ? 'auto' : 'smooth',
          block: 'nearest',
        });
      }
      nameInputRef.current?.focus({ preventScroll: true });
    }, 60);
  };

  const handleSelectOption = (optionValue: string) => {
    if (submitState === 'sent') return;
    playMarkerSlash();
    setSelectedIntent(optionValue);
    setValidationError('');
    const wasClosed = !composerOpen;
    setComposerOpen(true);
    if (wasClosed) {
      focusFormMobileAware();
    }
  };

  const handleOpenStudioDirect = () => {
    if (submitState === 'sent') return;
    setValidationError('');
    setComposerOpen(true);
    focusFormMobileAware();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitState === 'submitting') return;

    setValidationError('');
    setServerError('');

    const cleanName = name.trim();
    if (cleanName.length < 2) {
      setValidationError('Cuéntanos tu nombre o el de tu empresa.');
      return;
    }

    const cleanPhone = phone.trim();
    if (!isValidPhone(cleanPhone)) {
      setValidationError('Ingresa un número de teléfono válido para contactarte.');
      return;
    }

    if (!isValidEmail(contact)) {
      setValidationError('Ingresa un correo válido para responderte.');
      return;
    }

    const cleanMessage = message.trim();
    if (cleanMessage.length < 4) {
      setValidationError(
        'Cuéntanos en pocas líneas qué tienes en mente antes de enviar.'
      );
      return;
    }

    setSubmitState('submitting');
    setSlowPending(false);

    const web3FormsKey = (
      (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined) ?? ''
    ).trim();

    const controller = new AbortController();
    const slowTimerId = window.setTimeout(() => setSlowPending(true), 3500);
    const timeoutId = window.setTimeout(() => controller.abort(), 16000);

    try {
      if (web3FormsKey) {
        const w3Res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: web3FormsKey,
            subject: `[MALA FAMA] ${selectedIntent || 'Nuevo proyecto'} — ${cleanName}`,
            from_name: cleanName,
            replyto: contact.trim(),
            Nombre_o_Empresa: cleanName,
            Telefono: cleanPhone,
            Correo: contact.trim(),
            Motivo: selectedIntent || 'Consulta general',
            Proyecto_Referencia: sourceProject || 'Ninguno',
            message: cleanMessage,
          }),
          signal: controller.signal,
        });
        const w3Payload = await w3Res.json().catch(() => ({}));
        if (!w3Res.ok || w3Payload?.success !== true) {
          throw new Error(
            w3Payload?.message ||
              'No pudimos entregar el mensaje en este intento. Tus datos siguen intactos.'
          );
        }
        setReferenceId(`MF-${Date.now().toString(36).toUpperCase()}`);
        setSubmitState('sent');
        playStampThunk();
        trackEvent('contacto_form_envio', {
          status: 'success',
          motivo: selectedIntent || 'Consulta general',
        });
        return;
      }

      const res = await fetch(CONTACT_CHANNEL_CONFIG.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          intent: selectedIntent || 'Consulta general',
          sourceProject: sourceProject || undefined,
          name: cleanName,
          phone: cleanPhone,
          contact: contact.trim(),
          message: cleanMessage,
          'bot-field': botField,
        }),
        signal: controller.signal,
      });

      const payload = await res.json().catch(() => ({}));
      if (!res.ok || payload?.ok !== true) {
        if (window.location.hostname.endsWith('.netlify.app')) {
          const encoded = new URLSearchParams({
            'form-name': 'contacto',
            'bot-field': botField,
            intent: selectedIntent || 'Consulta general',
            sourceProject: sourceProject || '',
            name: cleanName,
            phone: cleanPhone,
            contact: contact.trim(),
            message: cleanMessage,
          }).toString();

          const nfRes = await fetch('/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: encoded,
            signal: controller.signal,
          });
          if (nfRes.ok) {
            setReferenceId(`MF-NF-${Date.now().toString(36).toUpperCase()}`);
            setSubmitState('sent');
            playStampThunk();
            trackEvent('contacto_form_envio', {
              status: 'success',
              motivo: selectedIntent || 'Consulta general',
            });
            return;
          }
        }

        throw new Error(
          payload?.error ||
            'No pudimos completar el envío en este intento. Tus datos siguen intactos para reintentar.'
        );
      }

      setReferenceId(typeof payload.actaId === 'string' ? payload.actaId : null);
      setSubmitState('sent');
      playStampThunk();
      trackEvent('contacto_form_envio', {
        status: 'success',
        motivo: selectedIntent || 'Consulta general',
      });
    } catch (err) {
      setSubmitState('error');
      trackEvent('contacto_form_envio', {
        status: 'error',
        motivo: selectedIntent || 'Consulta general',
      });
      if (err instanceof DOMException && err.name === 'AbortError') {
        setServerError(
          'El servidor de correo tardó demasiado en responder. Tus datos siguen intactos para reintentar.'
        );
      } else {
        setServerError(
          err instanceof Error
            ? err.message
            : 'Error al enviar. Tu mensaje sigue intacto para reintentar.'
        );
      }
    } finally {
      window.clearTimeout(slowTimerId);
      window.clearTimeout(timeoutId);
      setSlowPending(false);
    }
  };

  return (
    <>
      <section
        id="contacto"
        aria-labelledby="heading-contacto"
        className="relative w-full bg-[#0B0B0B] text-[#F6F2EA] py-16 lg:py-24 border-t border-white/10 overflow-hidden scroll-mt-14"
      >
        <div className="relative z-10 mx-auto w-full max-w-[1360px] px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-6 space-y-7">
            <h2
              id="heading-contacto"
              className="text-[clamp(2.25rem,4.4vw,3.75rem)] font-normal tracking-[-0.035em] leading-[1.04] text-[#F6F2EA]"
            >
              ¿Qué estás
              <br />
              preparando?
            </h2>

            {submitState !== 'sent' && (
              <div className="space-y-6">
                <div
                  role="radiogroup"
                  aria-label="Motivo de contacto"
                  className="flex flex-col items-start gap-2 sm:gap-3 pl-2 sm:pl-0"
                >
                  {CONTACT_INTENTS.map((option, idx) => {
                    const isSelected = selectedIntent === option.value;
                    const isHovered = hoveredIntent === option.value;
                    const showMark = isSelected || isHovered;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onPointerEnter={(e) => {
                          if (e.pointerType === 'mouse') {
                            setHoveredIntent(option.value);
                            setHoveredIndex(idx);
                          }
                        }}
                        onPointerLeave={() => {
                          setHoveredIntent(null);
                          setHoveredIndex(null);
                        }}
                        onFocus={() => {
                          setHoveredIntent(option.value);
                          setHoveredIndex(idx);
                        }}
                        onBlur={() => {
                          setHoveredIntent(null);
                          setHoveredIndex(null);
                        }}
                        onClick={() => handleSelectOption(option.value)}
                        className={`relative inline-flex items-center text-left text-[clamp(1.2rem,2.3vw,1.8rem)] font-normal tracking-[-0.025em] leading-snug px-3 py-2 transition-colors min-h-[48px] ${
                          showMark ? 'text-white' : 'text-[#F6F2EA]/85 hover:text-white'
                        }`}
                      >
                        <span className="relative z-10">{option.label}</span>

                        {showMark && (
                          <svg
                            viewBox="0 0 360 88"
                            fill="none"
                            aria-hidden="true"
                            preserveAspectRatio="none"
                            className="pointer-events-none absolute -inset-x-3 sm:-inset-x-5 -inset-y-2 w-[calc(100%+1.5rem)] sm:w-[calc(100%+2.5rem)] h-[calc(100%+1rem)]"
                          >
                            <motion.path
                              d="M178 8C268 6 348 22 350 44C352 67 272 80 182 81C90 82 11 66 10 44C9 21 88 9 194 7"
                              stroke="#FF1A17"
                              strokeOpacity={isSelected ? 1 : 0.88}
                              strokeWidth="4.2"
                              strokeLinecap="round"
                              initial={prefersReduced ? false : { pathLength: 0 }}
                              animate={{ pathLength: 1 }}
                              transition={{
                                duration: prefersReduced ? 0.05 : isSelected ? 0.32 : 0.22,
                                ease: 'easeOut',
                              }}
                            />
                          </svg>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-end justify-between gap-4 pt-1">
                  {!composerOpen ? (
                    <button
                      type="button"
                      onClick={handleOpenStudioDirect}
                      className="lg:hidden inline-flex items-center gap-2 text-base font-normal text-[#FF1A17] hover:text-[#F6F2EA] transition-colors py-2 min-h-[44px] whitespace-nowrap"
                    >
                      <span>{CONTACT_CHANNEL_CONFIG.openStudioCta} →</span>
                    </button>
                  ) : (
                    <p className="text-xs sm:text-sm font-normal text-[#A8A29E] max-w-xs">
                      Pasa por una opción o cambia de motivo sin perder lo que ya escribiste.
                    </p>
                  )}

                  <TachonCharacter
                    pose="circling"
                    active={hasCharacterReaction}
                    lookOffset={tachonLookOffset}
                    className="w-28 sm:w-44 h-auto shrink-0 ml-auto"
                  />
                </div>
              </div>
            )}
          </div>

          <div ref={formContainerRef} className="lg:col-span-6 w-full">
            {submitState === 'sent' ? (
              <div role="status" aria-live="polite" className="space-y-6 pt-2 max-w-lg">
                <p className="text-2xl sm:text-3xl font-normal tracking-[-0.02em] text-[#F6F2EA]">
                  Mensaje recibido por MALA FAMA. Ya hay algo de qué hablar.
                </p>

                <p className="text-sm font-normal text-[#A8A29E] leading-relaxed">
                  {name ? `${name} · ` : ''}
                  {selectedIntent ? `${selectedIntent} · ` : ''}
                  {sourceProject ? `Referencia: ${sourceProject} · ` : ''}
                  {phone ? `${phone} · ` : ''}
                  {contact}
                  {referenceId ? ` · Registro ${referenceId}` : ''}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSubmitState('idle');
                    setName('');
                    setPhone('');
                    setContact('');
                    setMessage('');
                    setBotField('');
                    setComposerOpen(false);
                    setSelectedIntent(null);
                    setHoveredIntent(null);
                    setHoveredIndex(null);
                    setReferenceId(null);
                    onClearSourceProject?.();
                  }}
                  className="text-sm font-normal text-[#F6F2EA] hover:text-[#FF1A17] underline underline-offset-4 py-2 min-h-[44px]"
                >
                  Enviar otro mensaje
                </button>
              </div>
            ) : composerOpen ? (
              <form
                name="contacto"
                method="POST"
                data-netlify="true"
                data-netlify-honeypot="bot-field"
                onSubmit={handleSubmit}
                noValidate
                aria-labelledby="form-heading-mala-fama"
                className="space-y-5 max-w-xl border-t lg:border-t-0 lg:border-l border-white/15 pt-8 lg:pt-2 lg:pl-10"
              >
                <input type="hidden" name="form-name" value="contacto" />
                <input
                  type="text"
                  name="bot-field"
                  value={botField}
                  onChange={(e) => setBotField(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />

                <div className="space-y-2">
                  <h3
                    id="form-heading-mala-fama"
                    className="text-[clamp(1.6rem,2.6vw,2.25rem)] font-normal tracking-[-0.025em] leading-[1.12] text-[#F6F2EA]"
                  >
                    {CONTACT_CHANNEL_CONFIG.formTitle}
                  </h3>

                  {(selectedIntent || sourceProject) && (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[#A8A29E]">
                      <span>
                        {selectedIntent ? `Motivo: ${selectedIntent}` : 'Consulta directa'}
                        {sourceProject ? ` · Proyecto: ${sourceProject}` : ''}
                      </span>
                      {sourceProject && onClearSourceProject && (
                        <button
                          type="button"
                          onClick={onClearSourceProject}
                          className="text-xs text-[#A8A29E] hover:text-[#F6F2EA] underline underline-offset-4"
                        >
                          Quitar referencia
                        </button>
                      )}
                    </div>
                  )}

                  {activeOption?.helper && (
                    <p className="text-sm font-normal text-[#F6F2EA]/85 pt-0.5">
                      {activeOption.helper}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs sm:text-sm font-normal text-[#A8A29E] mb-1.5"
                    >
                      {CONTACT_CHANNEL_CONFIG.nameLabel}
                    </label>
                    <input
                      ref={nameInputRef}
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="organization"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Tu nombre o marca"
                      className="w-full bg-transparent border-b border-white/30 focus:border-[#FF1A17] py-2.5 text-base font-normal text-[#F6F2EA] placeholder:text-[#A8A29E]/65 focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs sm:text-sm font-normal text-[#A8A29E] mb-1.5"
                    >
                      {CONTACT_CHANNEL_CONFIG.phoneLabel}
                    </label>
                    <input
                      id="contact-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+57 300 000 0000"
                      className="w-full bg-transparent border-b border-white/30 focus:border-[#FF1A17] py-2.5 text-base font-normal text-[#F6F2EA] placeholder:text-[#A8A29E]/65 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-reply"
                    className="block text-xs sm:text-sm font-normal text-[#A8A29E] mb-1.5"
                  >
                    {CONTACT_CHANNEL_CONFIG.emailLabel}
                  </label>
                  <input
                    id="contact-reply"
                    name="contact"
                    type="email"
                    autoComplete="email"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="nombre@marca.com"
                    className="w-full bg-transparent border-b border-white/30 focus:border-[#FF1A17] py-2.5 text-base font-normal text-[#F6F2EA] placeholder:text-[#A8A29E]/65 focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs sm:text-sm font-normal text-[#A8A29E] mb-1.5"
                  >
                    {CONTACT_CHANNEL_CONFIG.messageLabel}
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Cuéntanos en pocas líneas qué quieres hacer"
                    className="w-full bg-transparent border-b border-white/30 focus:border-[#FF1A17] py-2.5 text-base font-normal text-[#F6F2EA] placeholder:text-[#A8A29E]/65 focus:outline-none transition-colors resize-y"
                  />
                </div>

                {validationError && (
                  <p role="alert" className="text-sm font-normal text-[#FF1A17]">
                    {validationError}
                  </p>
                )}

                {submitState === 'error' && serverError && (
                  <p role="alert" className="text-sm font-normal text-[#FF1A17]">
                    {serverError}
                  </p>
                )}

                <div className="pt-1 flex flex-wrap items-center gap-4">
                  <button
                    type="submit"
                    disabled={submitState === 'submitting'}
                    className="bg-[#FF1A17] hover:bg-[#df1613] text-[#F6F2EA] text-sm sm:text-base font-normal px-6 py-3 transition-colors disabled:opacity-60 min-h-[44px] inline-flex items-center whitespace-nowrap"
                  >
                    {submitState === 'submitting'
                      ? slowPending
                        ? 'Conectando con el buzón…'
                        : 'Enviando…'
                      : `${CONTACT_CHANNEL_CONFIG.submitLabel} →`}
                  </button>

                  {submitState === 'submitting' && slowPending && (
                    <span className="text-xs text-[#A8A29E]">
                      Esperando confirmación del servidor de correo…
                    </span>
                  )}
                </div>
              </form>
            ) : (
              <div className="hidden lg:flex flex-col items-start justify-end lg:border-l border-white/15 lg:pl-10 pt-2 min-h-[220px] space-y-4">
                <p className="text-sm text-[#A8A29E] max-w-sm leading-relaxed">
                  Elige un motivo a la izquierda o abre el formulario directo para dejarnos tu nombre, teléfono y lo que estás armando.
                </p>
                <button
                  type="button"
                  onClick={handleOpenStudioDirect}
                  className="bg-[#FF1A17] hover:bg-[#df1613] text-[#F6F2EA] text-sm sm:text-base font-normal px-6 py-3 transition-colors min-h-[44px] inline-flex items-center whitespace-nowrap"
                >
                  {CONTACT_CHANNEL_CONFIG.openStudioCta} →
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <footer className="w-full bg-[#0B0B0B] text-[#F6F2EA] border-t border-white/10 py-9">
        <div className="mx-auto max-w-[1360px] px-6 md:px-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-5">
            <MalaFamaLogo className="w-16 h-auto shrink-0" />
            <div className="space-y-0.5">
              <p className="text-sm font-normal text-[#F6F2EA]">{SITE_COPY.slogan}</p>
              <p className="text-xs sm:text-sm font-normal text-[#A8A29E]">
                {SITE_COPY.tagline}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <a
              href={SOCIAL_LINKS.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-normal text-[#F6F2EA] hover:text-[#FF1A17] transition-colors py-2 min-h-[44px]"
            >
              <Instagram className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{SOCIAL_LINKS.instagram.handle} ↗</span>
            </a>
          </div>
        </div>
      </footer>
    </>
  );
};
