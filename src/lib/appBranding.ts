import type {
  AppBrandingConfig,
  DeveloperContactLink,
  DeveloperContactPlatform,
  DeveloperInfoConfig,
} from '../types/app';

const APP_BRANDING_CACHE_KEY = 'kn_app_branding_v1';
const DEFAULT_APP_TITLE = 'کودک نابغه';
const DEFAULT_FAVICON_HREF = '/icon.svg';
const DEFAULT_APPLE_TOUCH_HREF = '/apple-touch-icon.png';
const DEFAULT_MANIFEST_HREF = '/manifest.webmanifest';

const ALLOWED_PLATFORMS: ReadonlySet<DeveloperContactPlatform> = new Set([
  'rubika',
  'telegram',
  'eitaa',
  'bale',
  'whatsapp',
  'instagram',
  'website',
  'email',
  'phone',
  'other',
]);

const PLATFORM_DEFAULT_LABELS: Record<DeveloperContactPlatform, string> = {
  rubika: 'روبیکا',
  telegram: 'تلگرام',
  eitaa: 'ایتا',
  bale: 'بله',
  whatsapp: 'واتساپ',
  instagram: 'اینستاگرام',
  website: 'وب‌سایت',
  email: 'ایمیل',
  phone: 'تلفن',
  other: 'ارتباط',
};

let activeManifestBlobUrl: string | null = null;

export function sanitizeHttpsBrandingUrl(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }
    return parsed.toString();
  } catch {
    return '';
  }
}

export function sanitizeSafeContactUrl(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.hostname ? parsed.toString() : '';
    }
    if (parsed.protocol === 'mailto:') {
      const email = trimmed.slice(7).split('?')[0].trim();
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? `mailto:${email}` : '';
    }
    if (parsed.protocol === 'tel:') {
      const cleanTel = trimmed.slice(4).replace(/[^0-9+]/g, '');
      const digits = cleanTel.replace(/\D/g, '');
      return digits.length >= 3 ? `tel:${cleanTel}` : '';
    }
    return '';
  } catch {
    return '';
  }
}

export function sanitizeDeveloperInfo(
  raw?: Partial<DeveloperInfoConfig> | null
): DeveloperInfoConfig | undefined {
  if (!raw || typeof raw !== 'object') {
    return undefined;
  }

  const name = typeof raw.name === 'string' ? raw.name.trim().slice(0, 80) : '';
  const rawLinks = Array.isArray(raw.links) ? raw.links : [];
  const links: DeveloperContactLink[] = [];

  for (const item of rawLinks) {
    if (!item || typeof item !== 'object') continue;
    const rawPlatform =
      typeof item.platform === 'string' ? (item.platform.trim().toLowerCase() as DeveloperContactPlatform) : 'other';
    const platform: DeveloperContactPlatform = ALLOWED_PLATFORMS.has(rawPlatform)
      ? rawPlatform
      : 'other';

    const safeUrl = sanitizeSafeContactUrl(item.url);
    if (!safeUrl) continue;

    const rawLabel = typeof item.label === 'string' ? item.label.trim().slice(0, 50) : '';
    const rawHandle = typeof item.handle === 'string' ? item.handle.trim().slice(0, 80) : '';

    links.push({
      platform,
      label: rawLabel || PLATFORM_DEFAULT_LABELS[platform],
      ...(rawHandle ? { handle: rawHandle } : {}),
      url: safeUrl,
    });

    if (links.length >= 20) break;
  }

  return { name, links };
}

export function sanitizeAppBranding(raw?: Partial<AppBrandingConfig> | null): AppBrandingConfig {
  if (!raw || typeof raw !== 'object') {
    return {};
  }
  const appLogoUrl = sanitizeHttpsBrandingUrl(raw.appLogoUrl);
  const faviconUrl = sanitizeHttpsBrandingUrl(raw.faviconUrl);
  const androidIconUrl = sanitizeHttpsBrandingUrl(raw.androidIconUrl);
  const iosIconUrl = sanitizeHttpsBrandingUrl(raw.iosIconUrl);
  return {
    ...(appLogoUrl ? { appLogoUrl } : {}),
    ...(faviconUrl ? { faviconUrl } : {}),
    ...(androidIconUrl ? { androidIconUrl } : {}),
    ...(iosIconUrl ? { iosIconUrl } : {}),
  };
}

export interface CachedAppBranding {
  appTitle: string;
  branding: AppBrandingConfig;
  developerInfo?: DeveloperInfoConfig;
}

export function loadCachedAppBranding(): CachedAppBranding {
  if (typeof window === 'undefined') {
    return { appTitle: DEFAULT_APP_TITLE, branding: {} };
  }
  try {
    const raw = window.localStorage.getItem(APP_BRANDING_CACHE_KEY);
    if (!raw) {
      return { appTitle: DEFAULT_APP_TITLE, branding: {} };
    }
    const parsed = JSON.parse(raw) as {
      appTitle?: unknown;
      branding?: Partial<AppBrandingConfig>;
      developerInfo?: Partial<DeveloperInfoConfig>;
    };
    const appTitle =
      typeof parsed?.appTitle === 'string' && parsed.appTitle.trim()
        ? parsed.appTitle.trim().slice(0, 80)
        : DEFAULT_APP_TITLE;
    return {
      appTitle,
      branding: sanitizeAppBranding(parsed?.branding),
      developerInfo: sanitizeDeveloperInfo(parsed?.developerInfo),
    };
  } catch {
    return { appTitle: DEFAULT_APP_TITLE, branding: {} };
  }
}

export function saveCachedAppBranding(
  appTitle: string,
  branding?: Partial<AppBrandingConfig> | null,
  developerInfo?: Partial<DeveloperInfoConfig> | null
): void {
  if (typeof window === 'undefined') return;
  try {
    const cleanTitle = appTitle.trim().slice(0, 80) || DEFAULT_APP_TITLE;
    const cleanBranding = sanitizeAppBranding(branding);
    const cleanDeveloperInfo = sanitizeDeveloperInfo(developerInfo);
    window.localStorage.setItem(
      APP_BRANDING_CACHE_KEY,
      JSON.stringify({
        appTitle: cleanTitle,
        branding: cleanBranding,
        ...(cleanDeveloperInfo ? { developerInfo: cleanDeveloperInfo } : {}),
      })
    );
  } catch {
    // ignore storage limits
  }
}

function upsertHeadLink(
  rel: string,
  href: string,
  extraAttrs?: Record<string, string>
): void {
  if (typeof document === 'undefined') return;
  const selector = `link[rel="${rel}"]`;
  let el = document.head.querySelector<HTMLLinkElement>(selector);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
  if (extraAttrs) {
    for (const [k, v] of Object.entries(extraAttrs)) {
      if (v) {
        el.setAttribute(k, v);
      } else {
        el.removeAttribute(k);
      }
    }
  }
}

export function applyAppBrandingToDocument(
  appTitle?: string,
  rawBranding?: Partial<AppBrandingConfig> | null
): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const cleanTitle =
    typeof appTitle === 'string' && appTitle.trim()
      ? appTitle.trim().slice(0, 80)
      : DEFAULT_APP_TITLE;
  const branding = sanitizeAppBranding(rawBranding);

  const pageTitle = `${cleanTitle} | آموزش چرتکه ژاپنی (سوروبان)`;
  document.title = pageTitle;

  const ogTitle = document.head.querySelector<HTMLMetaElement>('meta[property="og:title"]');
  if (ogTitle) {
    ogTitle.setAttribute('content', pageTitle);
  }
  const appleTitle = document.head.querySelector<HTMLMetaElement>(
    'meta[name="apple-mobile-web-app-title"]'
  );
  if (appleTitle) {
    appleTitle.setAttribute('content', cleanTitle);
  }

  // 1. Browser Favicon
  const faviconHref = branding.faviconUrl || DEFAULT_FAVICON_HREF;
  const isSvg = /\.svg(\?|$)/i.test(faviconHref);
  upsertHeadLink('icon', faviconHref, {
    type: isSvg ? 'image/svg+xml' : '',
  });
  upsertHeadLink('shortcut icon', faviconHref);

  // 2. iOS / Apple Touch Icon
  const iosHref =
    branding.iosIconUrl ||
    branding.androidIconUrl ||
    branding.appLogoUrl ||
    DEFAULT_APPLE_TOUCH_HREF;
  upsertHeadLink('apple-touch-icon', iosHref);

  // 3. Dynamic Android / PWA Manifest override when custom Android icon or title is set
  const manifestEl = document.head.querySelector<HTMLLinkElement>('link[rel="manifest"]');
  if (activeManifestBlobUrl) {
    try {
      URL.revokeObjectURL(activeManifestBlobUrl);
    } catch {
      // ignore revoke errors
    }
    activeManifestBlobUrl = null;
  }

  if (branding.androidIconUrl || cleanTitle !== DEFAULT_APP_TITLE) {
    const origin =
      window.location.protocol === 'http:' || window.location.protocol === 'https:'
        ? window.location.origin
        : '';
    const iconSrc = branding.androidIconUrl || `${origin}/pwa-512x512.png`;
    const manifestObj = {
      id: '/',
      name: `${cleanTitle} — آموزش چرتکه سوروبان`,
      short_name: cleanTitle,
      description:
        'آموزش چرتکه ژاپنی و محاسبات ذهنی با بازی و چرتکه سه‌بعدی برای کودکان ۴ تا ۱۵ سال',
      theme_color: '#2563EB',
      background_color: '#F7F9FC',
      display: 'standalone',
      orientation: 'any',
      dir: 'rtl',
      lang: 'fa',
      start_url: origin ? `${origin}/` : '/',
      scope: origin ? `${origin}/` : '/',
      icons: [
        {
          src: iconSrc,
          sizes: '192x192',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: iconSrc,
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: iconSrc,
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
    };

    try {
      const blob = new Blob([JSON.stringify(manifestObj)], {
        type: 'application/manifest+json',
      });
      activeManifestBlobUrl = URL.createObjectURL(blob);
      upsertHeadLink('manifest', activeManifestBlobUrl);
    } catch {
      // keep existing manifest link if Blob creation fails
    }
  } else if (manifestEl) {
    manifestEl.setAttribute('href', DEFAULT_MANIFEST_HREF);
  }
}
