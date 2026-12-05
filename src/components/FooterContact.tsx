import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  CONTACT_CHANNEL_CONFIG,
  CONTACT_INTENTS,
  SITE_COPY,
} from '../data/content';
import { playMarkerSlash, playStampThunk } from '../utils/soundEngine';
import { MalaFamaLogo } from './BrandMarks';
import { TachonCharacter } from './TachonCharacter';

interface FooterContactProps {
  soundMuted: boolean;
  sourceProject?: string | null;
  onClearSourceProject?: () => void;
  openTrigger?: number;
}

function isValidEmail(raw: string): boolean {
  const value = raw.trim();
  if (value.length < 5 || value.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/**
 * <FooterContact /> — «¿QUÉ ESTÁS PREPARANDO?» + «Escribir a MALA FAMA»
 * - 4 opciones: Un lanzamiento, Una campaña en calle, Un rodaje y «Tengo otra cosa en mente».
 * - Elegir «Tengo otra cosa en mente» abre el formulario existente, envía el motivo «Otro»
 *   y muestra la ayuda «Empieza por lo que quieres que pase.».
 * - Mantiene únicamente mensaje y correo como campos visibles, conserva el borrador al
 *   cambiar de motivo y en móvil ubica el formulario justo debajo del selector.
 */
export const FooterContact: React.FC<FooterContactProps> = ({
  soundMuted,
  sourceProject = null,
  onClearSourceProject,
  openTrigger = 0,
}) => {
  const prefersReduced = useReducedMotion();

  const [selectedIntent, setSelectedIntent] = useState<string | null>(null);
  const [composerOpen, setComposerOpen] = useState(
    openTrigger > 0 || Boolean(sourceProject)
  );
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');

  const [validationError, setValidationError] = useState('');
  const [submitState, setSubmitState] = useState<
    'idle' | 'submitting' | 'sent' | 'error'
  >('idle');
  const [serverError, setServerError] = useState('');
  const [referenceId, setReferenceId] = useState<string | null>(null);

  const formContainerRef = useRef<HTMLDivElement>(null);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);

  const activeOption =
    CONTACT_INTENTS.find((opt) => opt.value === selectedIntent) ?? null;

  useEffect(() => {
    if (openTrigger > 0 || sourceProject) {
      setComposerOpen(true);
      const t = window.setTimeout(() => {
        messageInputRef.current?.focus({ preventScroll: true });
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
      messageInputRef.current?.focus({ preventScroll: true });
    }, 60);
  };

  const handleSelectOption = (optionValue: string) => {
    if (submitState === 'sent') return;
    playMarkerSlash(soundMuted);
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

    const cleanMessage = message.trim();
    if (cleanMessage.length < 4) {
      setValidationError(
        'Cuéntanos en pocas líneas qué tienes en mente antes de enviar.'
      );
      return;
    }

    if (!isValidEmail(contact)) {
      setValidationError('Ingresa un correo válido para responderte.');
      return;
    }

    setSubmitState('submitting');

    try {
      const res = await fetch(CONTACT_CHANNEL_CONFIG.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          intent: selectedIntent || 'Consulta general',
          sourceProject: sourceProject || undefined,
          message: cleanMessage,
          contact: contact.trim(),
        }),
      });

      const payload = await res.json().catch(() => ({}));
      if (!res.ok || payload?.ok !== true) {
        throw new Error(
          payload?.error ||
            'No pudimos enviar el mensaje. Tus datos siguen intactos para reintentar.'
        );
      }

      setReferenceId(typeof payload.actaId === 'string' ? payload.actaId : null);
      setSubmitState('sent');
      playStampThunk(soundMuted);
    } catch (err) {
      setSubmitState('error');
      setServerError(
        err instanceof Error
          ? err.message
          : 'Error al enviar. Tu mensaje sigue intacto para reintentar.'
      );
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
          {/* Columna izquierda: título + 4 opciones con óvalo rojo + acceso directo */}
          <div className="lg:col-span-6 space-y-8">
            <h2
              id="heading-contacto"
              className="text-[clamp(2.5rem,5.2vw,4.3rem)] font-normal tracking-[-0.035em] leading-[1.03] text-[#F6F2EA]"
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
                  className="flex flex-col items-start gap-2.5 sm:gap-3.5"
                >
                  {CONTACT_INTENTS.map((option) => {
                    const isSelected = selectedIntent === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => handleSelectOption(option.value)}
                        className="relative inline-flex items-center text-left text-2xl sm:text-[2rem] font-normal tracking-[-0.025em] leading-snug px-3 py-2 text-[#F6F2EA] hover:text-[#F6F2EA] transition-colors min-h-[48px]"
                      >
                        <span className="relative z-10">{option.label}</span>

                        {isSelected && (
                          <svg
                            viewBox="0 0 360 88"
                            fill="none"
                            aria-hidden="true"
                            preserveAspectRatio="none"
                            className="pointer-events-none absolute -inset-x-5 -inset-y-2 w-[calc(100%+2.5rem)] h-[calc(100%+1rem)]"
                          >
                            <motion.path
                              d="M178 8C268 6 348 22 350 44C352 67 272 80 182 81C90 82 11 66 10 44C9 21 88 9 194 7"
                              stroke="#FF1A17"
                              strokeWidth="4.2"
                              strokeLinecap="round"
                              initial={prefersReduced ? false : { pathLength: 0 }}
                              animate={{ pathLength: 1 }}
                              transition={{
                                duration: prefersReduced ? 0.05 : 0.36,
                                ease: 'easeOut',
                              }}
                            />
                          </svg>
                        )}
                      </button>
                    );
                  })}
                </div>

                {!composerOpen && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={handleOpenStudioDirect}
                      className="inline-flex items-center gap-2 text-base sm:text-lg font-normal text-[#FF1A17] hover:text-[#F6F2EA] transition-colors py-2 min-h-[44px] whitespace-nowrap"
                    >
                      <span>{CONTACT_CHANNEL_CONFIG.openStudioCta} →</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* En móvil aparece inmediatamente debajo del selector; en escritorio a la derecha */}
          <div ref={formContainerRef} className="lg:col-span-6 w-full">
            {submitState === 'sent' ? (
              <div role="status" aria-live="polite" className="space-y-6 pt-2 max-w-lg">
                <p className="text-2xl sm:text-3xl font-normal tracking-[-0.02em] text-[#F6F2EA]">
                  Mensaje recibido por MALA FAMA. Ya hay algo de qué hablar.
                </p>

                <p className="text-sm font-normal text-[#A8A29E]">
                  {selectedIntent ? `Motivo: ${selectedIntent} · ` : ''}
                  {sourceProject ? `Referencia: ${sourceProject} · ` : ''}
                  Respuesta a {contact}
                  {referenceId ? ` · Registro ${referenceId}` : ''}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSubmitState('idle');
                    setMessage('');
                    setContact('');
                    setComposerOpen(false);
                    setSelectedIntent(null);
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
                onSubmit={handleSubmit}
                noValidate
                aria-labelledby="form-heading-mala-fama"
                className="space-y-6 max-w-xl border-t lg:border-t-0 lg:border-l border-white/15 pt-8 lg:pt-2 lg:pl-10"
              >
                <div className="space-y-2">
                  <h3
                    id="form-heading-mala-fama"
                    className="text-2xl sm:text-3xl font-normal tracking-[-0.025em] text-[#F6F2EA]"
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

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs sm:text-sm font-normal text-[#A8A29E] mb-1.5"
                  >
                    {CONTACT_CHANNEL_CONFIG.messageLabel}
                  </label>
                  <textarea
                    ref={messageInputRef}
                    id="contact-message"
                    name="message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Cuéntanos en pocas líneas qué quieres hacer"
                    className="w-full bg-transparent border-b border-white/30 focus:border-[#FF1A17] py-2.5 text-base font-normal text-[#F6F2EA] placeholder:text-[#A8A29E]/65 focus:outline-none transition-colors resize-y"
                  />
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

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={submitState === 'submitting'}
                    className="bg-[#FF1A17] hover:bg-[#df1613] text-[#F6F2EA] text-sm sm:text-base font-normal px-6 py-3 transition-colors disabled:opacity-60 min-h-[44px] inline-flex items-center whitespace-nowrap"
                  >
                    {submitState === 'submitting'
                      ? 'Enviando…'
                      : `${CONTACT_CHANNEL_CONFIG.submitLabel} →`}
                  </button>
                </div>
              </form>
            ) : (
              <div className="hidden lg:flex items-end justify-end pt-6">
                <TachonCharacter pose="circling" className="w-56 h-auto" />
              </div>
            )}
          </div>
        </div>
      </section>

      <footer className="w-full bg-[#0B0B0B] text-[#F6F2EA] border-t border-white/10 py-9">
        <div className="mx-auto max-w-[1360px] px-6 md:px-12 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex flex-wrap items-center gap-5">
            <MalaFamaLogo className="w-16 h-auto shrink-0" />
            <span className="text-sm font-normal text-[#F6F2EA]">{SITE_COPY.slogan}</span>
          </div>

          <p className="text-xs sm:text-sm font-normal text-[#A8A29E]">
            {SITE_COPY.tagline}
          </p>
        </div>
      </footer>
    </>
  );
};
