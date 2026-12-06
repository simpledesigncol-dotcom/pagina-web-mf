export const SITE_ORIGIN: string;
export const HOME_TITLE: string;
export const HOME_DESCRIPTION: string;

export interface RouteMeta {
  path: string;
  caseSlug: 'pepe-y-roni' | 'kfc' | 'pinilla' | null;
  title: string;
  description: string;
  ogImage: string;
  is404: boolean;
}

export const ROUTE_META: Record<string, RouteMeta>;
export const PROFESSIONAL_SERVICE_JSON_LD: Record<string, unknown>;

export function normalizePathname(pathname: string): string;
export function getRouteMeta(pathname: string): RouteMeta;
export function isKnownRoutePath(pathname: string): boolean;
export function renderSsrSemanticHtml(pathname: string): string;
export function injectRouteHtmlMeta(html: string, pathname: string, origin?: string): string;
