import React, { useEffect, useState } from 'react';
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
  focusTrigger?: number;
}

function isValidReplyChannel(raw: string): boolean {
  const value = raw.trim();
  if (value.length < 3) return false;
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  const digits = value.replace(/\D/g, '');
  const isPhone = digits.length >= 7 && digits.length <= 15;
  const isSocial = /^@[a-zA-Z0-9._]{2,30}$/.test(value);
  return isEmail || isPhone || isSocial;
}

/**
 * <FooterContact /> — "¿QUÉ ESTÁS PREPARANDO?" + CONTACTO CON MAJO
 * - Tres opciones grandes: «Un lanzamiento», «Una campaña en calle», «Un rodaje».
 * - Al tocar, un óvalo rojo rodea la opción SIN tachar sus letras; el usuario puede cambiarla.
 * - Ofrece «Escribirle directamente a Majo» desde el inicio si prefiere saltar la selección.
 * - Acción «Hablar con Majo ↗» abre los 2 únicos campos del canal real configurado (/api/contact):
 *   mensaje + medio de respuesta, conservando la opción elegida y el proyecto de origen.
 * - Nunca muestra éxito por un simple clic; valida y espera respuesta real del servidor.
 */
export const FooterContact: React.FC<FooterContactProps> = ({
  soundMuted,
  sourceProject = null,
  onClearSourceProject,
  focusTrigger = 0,
}) => {
  const prefersReduced = useReducedMotion();

  const [selectedIntent, setSelectedIntent] = useState<string | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');

  const [validationError, setValidationError] = useState('');
  const [submitState, setSubmitState] = useState<
    'idle' | 'submitting' | 'sent' | 'error'
  >('idle');
  const [serverError, setServerError] = useState('');
  const [referenceId, setReferenceId] = useState<string | null>(null);

  useEffect(() => {
    if (sourceProject) {
      setComposerOpen(true);
    }
  }, [sourceProject, focusTrigger]);

  const handleSelectOption = (option: string) => {
    if (submitState === 'sent') return;
    playMarkerSlash(soundMuted);
    setSelectedIntent(option);
    setValidationError('');
  };

  const handleOpenComposer = () => {
    setValidationError('');
    setComposerOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');
    setServerError('');

    const cleanMessage = message.trim();
    if (cleanMessage.length < 4) {
      setValidationError('Escribe un mensaje breve para Majo antes de enviar.');
      return;
    }

    if (!isValidReplyChannel(contact)) {
      setValidationError('Indica un correo, WhatsApp o @usuario válido para responderte.');
      return;
    }

    setSubmitState('submitting');

    try {
      const res = await fetch(CONTACT_CHANNEL_CONFIG.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          intent: selectedIntent || 'Contacto directo',
          sourceProject: sourceProject || undefined,
          message: cleanMessage,
          contact: contact.trim(),
        }),
      });

      const payload = await res.json().catch(() => ({}));
      if (!res.ok || payload?.ok !== true) {
        throw new Error(payload?.error || 'No pudimos enviar tu mensaje.');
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
        className="relative w-full min-h-[82dvh] bg-[#0B0B0B] text-[#F6F2EA] py-20 lg:py-28 border-t border-white/10 overflow-hidden flex items-center scroll-mt-14"
      >
        <div className="relative z-10 mx-auto w-full max-w-[1360px] px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          {/* Columna izquierda: título, 3 opciones con óvalo rojo, acceso a Majo */}
          <div className="lg:col-span-8 space-y-9">
            <h2
              id="heading-contacto"
              className="text-[clamp(2.6rem,5.8vw,4.5rem)] font-normal tracking-[-0.035em] leading-[1.03] text-[#F6F2EA]"
            >
              ¿Qué estás
              <br />
              preparando?
            </h2>

            {submitState === 'sent' ? (
              <div role="status" aria-live="polite" className="space-y-6 pt-2 max-w-lg">
                <p className="text-2xl sm:text-3xl font-normal tracking-[-0.02em] text-[#F6F2EA]">
                  Mensaje enviado a Majo. Ya hay algo de qué hablar.
                </p>

                <p className="text-sm font-normal text-[#A8A29E]">
                  {selectedIntent ? `${selectedIntent} · ` : ''}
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
            ) : (
              <div className="space-y-8">
                {/* Tres opciones de texto grandes */}
                <div
                  role="radiogroup"
                  aria-label="Tipo de proyecto"
                  className="flex flex-col items-start gap-3 sm:gap-4"
                >
                  {CONTACT_INTENTS.map((option) => {
                    const isSelected = selectedIntent === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => handleSelectOption(option)}
                        className="relative inline-flex items-center text-left text-2xl sm:text-[2rem] font-normal tracking-[-0.025em] leading-snug px-3 py-2 text-[#F6F2EA] hover:text-[#F6F2EA] transition-colors min-h-[48px]"
                      >
                        {/* El texto queda siempre limpio dentro del óvalo sin ser tachado */}
                        <span className="relative z-10">{option}</span>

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
                              transition={{ duration: prefersReduced ? 0.05 : 0.36, ease: 'easeOut' }}
                            />
                          </svg>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Acciones hacia Majo */}
                {!composerOpen ? (
                  <div className="pt-2 flex flex-wrap items-center gap-7">
                    <button
                      type="button"
                      onClick={handleOpenComposer}
                      className="inline-flex items-center gap-2 text-base sm:text-lg font-normal text-[#F6F2EA] hover:text-[#FF1A17] transition-colors py-2 min-h-[44px] whitespace-nowrap"
                    >
                      <span>{CONTACT_CHANNEL_CONFIG.directActionLabel} ↗</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleOpenComposer}
                      className="inline-flex items-center text-sm font-normal text-[#A8A29E] hover:text-[#F6F2EA] transition-colors py-2 min-h-[44px]"
                    >
                      {CONTACT_CHANNEL_CONFIG.skipSelectionLabel}
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-6 max-w-lg pt-2 border-t border-white/15"
                  >
                    {(selectedIntent || sourceProject) && (
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 text-xs sm:text-sm text-[#A8A29E]">
                        <span>
                          {selectedIntent || 'Mensaje directo'}
                          {sourceProject ? ` · Proyecto de origen: ${sourceProject}` : ''}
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

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-normal text-[#A8A29E] mb-1.5"
                      >
                        Mensaje para Majo
                      </label>
                      <textarea
                        id="contact-message"
                        name="message"
                        rows={2}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Cuéntale en pocas líneas qué quieres hacer"
                        className="w-full bg-transparent border-b border-white/30 focus:border-[#FF1A17] py-2.5 text-base font-normal text-[#F6F2EA] placeholder:text-[#A8A29E]/70 focus:outline-none transition-colors resize-y"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-reply"
                        className="block text-xs font-normal text-[#A8A29E] mb-1.5"
                      >
                        Medio de respuesta
                      </label>
                      <input
                        id="contact-reply"
                        name="contact"
                        type="text"
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        placeholder="Tu correo, WhatsApp o @usuario"
                        className="w-full bg-transparent border-b border-white/30 focus:border-[#FF1A17] py-2.5 text-base font-normal text-[#F6F2EA] placeholder:text-[#A8A29E]/70 focus:outline-none transition-colors"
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

                    <div className="flex flex-wrap items-center gap-6 pt-1">
                      <button
                        type="submit"
                        disabled={submitState === 'submitting'}
                        className="bg-[#FF1A17] hover:bg-[#df1613] text-[#F6F2EA] text-sm sm:text-base font-normal px-6 py-3 transition-colors disabled:opacity-60 min-h-[44px] inline-flex items-center whitespace-nowrap"
                      >
                        {submitState === 'submitting'
                          ? 'Enviando…'
                          : `${CONTACT_CHANNEL_CONFIG.directActionLabel} ↗`}
                      </button>

                      <button
                        type="button"
                        onClick={() => setComposerOpen(false)}
                        className="text-sm font-normal text-[#A8A29E] hover:text-[#F6F2EA] transition-colors py-2 min-h-[44px]"
                      >
                        Cambiar opción
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>

          {/* Personaje Tachón a la derecha rodeando la opción elegida (sin nube gris aquí) */}
          <div className="lg:col-span-4 hidden lg:flex items-end justify-end">
            <TachonCharacter pose="circling" className="w-56 h-auto" />
          </div>
        </div>
      </section>

      {/* Footer limpio */}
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
