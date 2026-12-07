'use client';
import { useBranding } from '@/components/backend/branding-context';
import Link from 'next/link';
export function Logo({
  variant = 'header',
}: { variant?: 'header' | 'footer' } = {}) {
  const branding = useBranding();
  const footer = variant === 'footer';
  const logo = (footer && branding.whiteLogo) || branding.logo;
  const darkLogo =
    !footer && branding.whiteLogo !== logo ? branding.whiteLogo : undefined;
  const defaultClass = darkLogo ? ' brand-logo-light' : '';
  const siteTitle = branding.siteTitle || "Informer's Idea";
  const renderImage = (src: string, className: string) => (
    <img
      className={'uploaded-brand-logo' + className}
      src={src}
      alt={siteTitle}
      style={{ width: 'auto', maxWidth: 210, height: 48, objectFit: 'contain' }}
    />
  );
  return (
    <Link
      href="/"
      className={
        'brand' +
        (footer && !branding.whiteLogo ? ' brand-footer-fallback' : '')
      }
      aria-label={`${siteTitle} home`}
    >
      {logo ? (
        renderImage(logo, defaultClass)
      ) : (
        <img
          className={defaultClass || undefined}
          src="/logo/icon.svg"
          width="40"
          height="48"
          alt=""
        />
      )}
      {!logo && (
        <span className={defaultClass || undefined}>
          <strong>
            {branding.siteTitle && branding.siteTitle !== "Informer's Idea" ? (
              branding.siteTitle
            ) : (
              <>
                Informer’s <em>Idea</em>
              </>
            )}
          </strong>
          <small>{branding.tagline || 'Smart Tools for a Smarter You'}</small>
        </span>
      )}
      {darkLogo && renderImage(darkLogo, ' brand-logo-dark')}
    </Link>
  );
}
