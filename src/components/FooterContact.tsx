import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FORM_INTENTS, SITE_COPY } from '../data/content';
import { playMarkerSlash, playStampThunk } from '../utils/soundEngine';
import { MalaFamaLogo } from './BrandMarks';
import { CorbataCharacter } from './CorbataCharacter';
import { TachonCharacter } from './TachonCharacter';

interface FooterContactProps {
  soundMuted: boolean;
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
 * <FooterContact /> — "¿QUÉ ESTÁS PREPARANDO?" + FOOTER
 * 1. Sin campos de texto al inicio: 4 opciones verticales grandes.
 * 2. Al elegir una, se tacha con rayón rojo (#E11B1B) y se revelan:
 *    - Único campo obligatorio con línea inferior: "¿Cómo te encontramos?"
 *    - Campo opcional corto: "Cuéntanos un poco más"
 *    - Botón rojo "Enviar ↗" + secundario "Escribir por WhatsApp"
 * 3. Personajes grandes a la derecha (sello flotando y marcador levantando la esquina del fondo).
 * 4. Éxito: sello estampa "APROBADO" y dice "Listo. Ya hay algo de qué hablar."
 */
export const FooterContact: React.FC<FooterContactProps> = ({ soundMuted }) => {
  const [selectedIntent, setSelectedIntent] = useState<string | null>(null);
  const [contact, setContact] = useState('');
  const [notes, setNotes] = useState('');

  const [validationError, setValidationError] = useState('');
  const [submitState, setSubmitState] = useState<
    'idle' | 'submitting' | 'approved' | 'error'
  >('idle');
  const [serverError, setServerError] = useState('');

  const handleSelectIntent = (intent: string) => {
    if (submitState === 'approved') return;
    playMarkerSlash(soundMuted);
    setSelectedIntent(intent);
    setValidationError('');
  };

  const submitProject = async () => {
    setValidationError('');
    setServerError('');

    if (!selectedIntent) {
      setValidationError('Elige primero qué estás preparando.');
      return;
    }

    if (!isValidReplyChannel(contact)) {
      setValidationError('Déjanos un correo o WhatsApp válido para responderte.');
      return;
    }

    const composedProblem = notes.trim()
      ? `${selectedIntent} — ${notes.trim()}`
      : selectedIntent;

    setSubmitState('submitting');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          intent: selectedIntent,
          problem: composedProblem,
          contact: contact.trim(),
        }),
      });

      const payload = await res.json().catch(() => ({}));
      if (!res.ok || payload?.ok !== true) {
        throw new Error(payload?.error || 'No se pudo enviar en este intento.');
      }

      setSubmitState('approved');
      playStampThunk(soundMuted);
    } catch (err) {
      setSubmitState('error');
      setServerError(
        err instanceof Error
          ? err.message
          : 'Error al enviar. Tu mensaje sigue intacto.'
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitProject();
  };

  const whatsappHref = (() => {
    const baseText = selectedIntent
      ? `Hola MALA FAMA, estoy en "${selectedIntent}"${notes.trim() ? `: ${notes.trim()}` : ''}`
      : 'Hola MALA FAMA, tengo un proyecto.';
    return `https://wa.me/?text=${encodeURIComponent(baseText)}`;
  })();

  return (
    <>
      <section
        id="contacto"
        aria-labelledby="heading-contacto"
        className="relative w-full bg-[#0A0A0A] text-[#F5F5F5] py-24 lg:py-32 border-t border-white/10 overflow-hidden"
      >
        {/* Esquina roja levantada abajo a la derecha como en el mockup 1 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 w-72 h-56 overflow-hidden"
        >
          <div className="absolute right-[-40px] bottom-[-40px] w-72 h-72 -rotate-12 bg-[#E11B1B]/25 blur-2xl" />
          <svg viewBox="0 0 260 180" className="w-full h-full">
            <polygon points="260,40 260,180 80,180" fill="#E11B1B" />
            <polygon points="260,40 80,180 140,120" fill="#171717" />
          </svg>
        </div>

        <div className="relative z-10 mx-auto max-w-[1320px] px-5 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-end">
          {/* Columna izquierda: Opciones verticales + campos condicionales minimalistas */}
          <div className="lg:col-span-7 space-y-10">
            <h2
              id="heading-contacto"
              className="text-[clamp(2.4rem,5.5vw,4.4rem)] font-medium tracking-[-0.035em] leading-[1.03] text-[#F5F5F5]"
            >
              ¿Qué estás
              <br />
              preparando?
            </h2>

            {submitState === 'approved' ? (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                role="status"
                aria-live="polite"
                className="space-y-6 pt-2"
              >
                <span className="inline-block border border-[#E11B1B] px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#E11B1B]">
                  Aprobado
                </span>

                <p className="text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[#F5F5F5]">
                  Listo. Ya hay algo de qué hablar.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedIntent(null);
                    setContact('');
                    setNotes('');
                    setSubmitState('idle');
                  }}
                  className="text-sm text-[#A3A3A3] hover:text-[#F5F5F5] underline underline-offset-4 py-2 min-h-[44px]"
                >
                  Enviar otra idea
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-9">
                {/* Opciones verticales sin campos de texto visibles al inicio */}
                <div className="flex flex-col items-start gap-3">
                  {FORM_INTENTS.map((option) => {
                    const isSelected = selectedIntent === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => handleSelectIntent(option)}
                        aria-pressed={isSelected}
                        className={`relative text-left text-xl sm:text-2xl font-normal tracking-[-0.02em] py-2 pr-6 transition-colors min-h-[44px] ${
                          isSelected
                            ? 'text-[#F5F5F5]'
                            : 'text-[#D4D4D4] hover:text-[#F5F5F5]'
                        }`}
                      >
                        <span>{option}</span>

                        {isSelected && (
                          <svg
                            viewBox="0 0 260 36"
                            fill="none"
                            aria-hidden="true"
                            preserveAspectRatio="none"
                            className="absolute inset-0 w-full h-full pointer-events-none"
                          >
                            <motion.path
                              d="M-4 21C78 14 176 13 264 18"
                              stroke="#E11B1B"
                              strokeWidth="7"
                              strokeLinecap="round"
                              initial={{ pathLength: 0 }}
                              animate={{ pathLength: 1 }}
                              transition={{ duration: 0.3 }}
                            />
                          </svg>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Campos revelados SOLO después de elegir una opción */}
                {selectedIntent && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.32 }}
                    className="space-y-7 max-w-md pt-2"
                  >
                    <div>
                      <label htmlFor="contact-reply" className="sr-only">
                        ¿Cómo te encontramos?
                      </label>
                      <input
                        id="contact-reply"
                        name="contact"
                        type="text"
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        placeholder="¿Cómo te encontramos? (correo o WhatsApp)"
                        className="w-full bg-transparent border-b border-white/30 focus:border-[#E11B1B] py-3 text-base text-[#F5F5F5] placeholder:text-[#A3A3A3] focus:outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-notes" className="sr-only">
                        Cuéntanos un poco más
                      </label>
                      <input
                        id="contact-notes"
                        name="notes"
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Cuéntanos un poco más (opcional)"
                        className="w-full bg-transparent border-b border-white/20 focus:border-[#E11B1B] py-3 text-base text-[#F5F5F5] placeholder:text-[#A3A3A3]/80 focus:outline-none transition-colors"
                      />
                    </div>

                    {validationError && (
                      <p role="alert" className="text-sm text-[#E11B1B]">
                        {validationError}
                      </p>
                    )}

                    {submitState === 'error' && serverError && (
                      <p role="alert" className="text-sm text-[#E11B1B]">
                        {serverError}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-5 pt-2">
                      <button
                        type="submit"
                        disabled={submitState === 'submitting'}
                        className="bg-[#E11B1B] hover:bg-[#c81515] text-[#F5F5F5] text-sm sm:text-base font-medium px-6 py-3.5 transition-colors disabled:opacity-60 min-h-[48px] inline-flex items-center"
                      >
                        {submitState === 'submitting' ? 'Enviando…' : 'Enviar ↗'}
                      </button>

                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm sm:text-base font-medium text-[#D4D4D4] hover:text-[#F5F5F5] border-b border-white/25 hover:border-[#F5F5F5] py-2 transition-colors min-h-[44px] inline-flex items-center"
                      >
                        Escribir por WhatsApp
                      </a>
                    </div>
                  </motion.div>
                )}
              </form>
            )}
          </div>

          {/* Personajes grandes a la derecha como en ambos mockups */}
          <div className="lg:col-span-5 flex items-end justify-end gap-2 pt-8">
            <TachonCharacter pose="lifting_corner" className="w-48 sm:w-60 h-auto" />
            <CorbataCharacter
              pose={submitState === 'approved' ? 'stamping' : 'floating'}
              className="w-40 sm:w-48 h-auto -ml-8 mb-12"
            />
          </div>
        </div>
      </section>

      {/* 7. FOOTER */}
      <footer className="w-full bg-[#0A0A0A] text-[#F5F5F5] border-t border-white/10 py-10">
        <div className="mx-auto max-w-[1320px] px-5 md:px-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-6">
            <MalaFamaLogo className="w-16 h-auto shrink-0" />
            <span className="text-sm text-[#F5F5F5]">{SITE_COPY.slogan}</span>
            <span className="text-sm text-[#A3A3A3]">{SITE_COPY.location}</span>
          </div>

          <a
            href="#contacto"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('contacto')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="text-sm font-medium text-[#F5F5F5] hover:text-[#E11B1B] transition-colors py-2"
          >
            Contacto ↗
          </a>
        </div>
      </footer>
    </>
  );
};
