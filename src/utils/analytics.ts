export type AnalyticsEventName =
  | 'tengo_un_proyecto_click'
  | 'contacto_form_envio'
  | 'caso_reproduccion';

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
    plausible?: (eventName: string, options?: { props?: Record<string, unknown> }) => void;
  }
}

const PLAUSIBLE_DOMAIN = (
  (import.meta.env.VITE_PLAUSIBLE_DOMAIN as string | undefined) ?? ''
).trim();

const GA_MEASUREMENT_ID = (
  (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined) ?? ''
).trim();

let initialized = false;

export function initAnalytics(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  window.dataLayer = window.dataLayer || [];

  if (PLAUSIBLE_DOMAIN && !document.querySelector('script[data-mf-plausible]')) {
    const script = document.createElement('script');
    script.defer = true;
    script.dataset.domain = PLAUSIBLE_DOMAIN;
    script.dataset.mfPlausible = '1';
    script.src = 'https://plausible.io/js/script.js';
    document.head.appendChild(script);
  }

  if (
    GA_MEASUREMENT_ID &&
    /^G-[A-Z0-9]+$/i.test(GA_MEASUREMENT_ID) &&
    !document.querySelector('script[data-mf-ga4]')
  ) {
    const gtagScript = document.createElement('script');
    gtagScript.async = true;
    gtagScript.dataset.mfGa4 = '1';
    gtagScript.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
      GA_MEASUREMENT_ID
    )}`;
    document.head.appendChild(gtagScript);

    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push({ args });
    };
    window.gtag('js', new Date());
    window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: true });
  }
}

export function trackPageView(pathname: string, title?: string): void {
  if (typeof window === 'undefined') return;
  initAnalytics();

  window.dataLayer?.push({
    event: 'page_view',
    page_path: pathname,
    page_title: title ?? document.title,
  });

  if (typeof window.gtag === 'function' && GA_MEASUREMENT_ID) {
    window.gtag('event', 'page_view', {
      page_path: pathname,
      page_title: title ?? document.title,
    });
  }

  if (typeof window.plausible === 'function') {
    window.plausible('pageview');
  }
}

export function trackEvent(
  eventName: AnalyticsEventName,
  props: Record<string, string | boolean> = {}
): void {
  if (typeof window === 'undefined') return;
  initAnalytics();

  window.dataLayer?.push({
    event: eventName,
    ...props,
  });

  if (typeof window.gtag === 'function' && GA_MEASUREMENT_ID) {
    window.gtag('event', eventName, props);
  }

  if (typeof window.plausible === 'function') {
    window.plausible(eventName, { props });
  }
}
