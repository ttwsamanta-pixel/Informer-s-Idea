'use client';
import { useState } from 'react';
import { defaultQRDesign, type QRDesign } from '@/lib/processing/qr-design';
import type { QRSettings } from '@/lib/processing/qr';
import { Field } from './shared';

export function QRCustomizer({
  design,
  change,
  settings,
  update,
  onError,
}: {
  design: QRDesign;
  change: (d: QRDesign) => void;
  settings: QRSettings;
  update: <K extends keyof QRSettings>(key: K, value: QRSettings[K]) => void;
  onError: (error: string) => void;
}) {
  const [tab, setTab] = useState('Frames');
  const set = <K extends keyof QRDesign>(key: K, value: QRDesign[K]) =>
    change({ ...design, [key]: value });
  const colors = (
    label: string,
    key: 'eyeColor' | 'pupilColor' | 'frameColor' | 'secondColor',
  ) => (
    <Field label={label}>
      <input
        type="color"
        value={design[key]}
        onChange={(e) => set(key, e.target.value)}
      />
    </Field>
  );
  const choices = (
    label: string,
    key: 'shape' | 'eye' | 'pupil' | 'frame',
    options: string[],
  ) => (
    <fieldset className="qr-choices">
      <legend>{label}</legend>
      {options.map((option) => (
        <button
          type="button"
          key={option}
          aria-pressed={design[key] === option}
          onClick={() => set(key, option)}
        >
          <span className={`qr-swatch qr-swatch-${option}`} aria-hidden="true">
            {option === 'none' ? '×' : option === 'label' ? 'SCAN' : '▦'}
          </span>
          {option}
        </button>
      ))}
    </fieldset>
  );
  return (
    <>
      <div className="qr-section-heading">
        <h2>2. Customize</h2>
        <button
          type="button"
          className="button secondary"
          onClick={() => {
            change({ ...defaultQRDesign });
            update('foreground', '#11132b');
            update('background', '#ffffff');
            update('correction', 'M');
          }}
        >
          Reset design
        </button>
      </div>
      <div className="qr-tabs" role="tablist" aria-label="QR customization">
        {['Frames', 'Shapes', 'Logo', 'Level'].map((name) => (
          <button
            type="button"
            role="tab"
            id={`qr-tab-${name}`}
            aria-controls="qr-options"
            aria-selected={tab === name}
            key={name}
            onClick={() => setTab(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <div
        id="qr-options"
        role="tabpanel"
        aria-labelledby={`qr-tab-${tab}`}
        className="qr-options"
      >
        {tab === 'Frames' && (
          <>
            <fieldset className="qr-choices">
              <legend>Ready-made styles</legend>
              {[
                ['Classic', '#11132b', 'square', 'none'],
                ['Violet', '#6236ff', 'rounded', 'rounded'],
                ['Ocean', '#075985', 'dots', 'label'],
                ['Forest', '#14532d', 'rounded', 'label'],
              ].map(([name, color, shape, frame]) => (
                <button
                  type="button"
                  key={name}
                  onClick={() => {
                    change({
                      ...design,
                      shape,
                      frame,
                      frameColor: color,
                      eyeColor: color,
                      pupilColor: color,
                      gradient: false,
                    });
                    update('foreground', color);
                  }}
                >
                  <span style={{ color }} aria-hidden="true">
                    ▦
                  </span>
                  {name}
                </button>
              ))}
            </fieldset>
            {choices('Frame', 'frame', ['none', 'square', 'rounded', 'label'])}
            {design.frame !== 'none' && colors('Frame color', 'frameColor')}
            {design.frame === 'label' && (
              <Field label="Frame text">
                <input
                  maxLength={32}
                  value={design.caption}
                  onChange={(e) => set('caption', e.target.value)}
                />
              </Field>
            )}
          </>
        )}
        {tab === 'Shapes' && (
          <>
            {choices('Body shape', 'shape', ['square', 'rounded', 'dots'])}
            <div className="field-row">
              <Field label="Body color">
                <input
                  type="color"
                  value={settings.foreground}
                  onChange={(e) => update('foreground', e.target.value)}
                />
              </Field>
              {colors('Gradient end color', 'secondColor')}
            </div>
            <label className="qr-check">
              <input
                type="checkbox"
                checked={design.gradient}
                onChange={(e) => set('gradient', e.target.checked)}
              />
              Use color gradient
            </label>
            {choices('Outer eye shape', 'eye', ['square', 'rounded'])}
            {choices('Inner eye shape', 'pupil', ['square', 'rounded', 'dots'])}
            <div className="field-row">
              {colors('Outer eye color', 'eyeColor')}
              {colors('Inner eye color', 'pupilColor')}
            </div>
            <Field label="QR background">
              <input
                type="color"
                value={settings.background}
                onChange={(e) => update('background', e.target.value)}
              />
            </Field>
            <label className="qr-check">
              <input
                type="checkbox"
                checked={design.transparent}
                onChange={(e) => set('transparent', e.target.checked)}
              />
              Transparent background (PNG / SVG)
            </label>
          </>
        )}
        {tab === 'Logo' && (
          <>
            <p>Add your own logo to the centre of the QR code.</p>
            <Field label="Upload logo (PNG, JPEG or WebP, up to 5 MB)">
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file) return;
                  onError('');
                  if (
                    !['image/png', 'image/jpeg', 'image/webp'].includes(
                      file.type,
                    ) ||
                    file.size > 5 * 1024 * 1024
                  ) {
                    onError('Choose a PNG, JPEG or WebP image under 5 MB.');
                    return;
                  }
                  const url = URL.createObjectURL(file);
                  try {
                    const image = new Image();
                    image.src = url;
                    await image.decode();
                    const canvas = document.createElement('canvas');
                    const scale = Math.min(
                      1,
                      512 / Math.max(image.width, image.height),
                    );
                    canvas.width = Math.max(1, Math.round(image.width * scale));
                    canvas.height = Math.max(
                      1,
                      Math.round(image.height * scale),
                    );
                    canvas
                      .getContext('2d')!
                      .drawImage(image, 0, 0, canvas.width, canvas.height);
                    set('logo', canvas.toDataURL('image/png'));
                  } catch {
                    onError(
                      'This image could not be opened. Try another file.',
                    );
                  } finally {
                    URL.revokeObjectURL(url);
                  }
                }}
              />
            </Field>
            {design.logo && (
              <>
                <img
                  className="qr-logo-thumbnail"
                  src={design.logo}
                  alt="Uploaded QR logo"
                />
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => set('logo', '')}
                >
                  Remove logo
                </button>
              </>
            )}
            <Field label={`Logo size: ${design.logoSize}%`}>
              <input
                type="range"
                min={10}
                max={20}
                value={design.logoSize}
                onChange={(e) => set('logoSize', Number(e.target.value))}
              />
            </Field>
            <label className="qr-check">
              <input
                type="checkbox"
                checked={design.logoBackground}
                onChange={(e) => set('logoBackground', e.target.checked)}
              />
              White background behind logo
            </label>
            <p className="tool-note">
              Logo codes use high error correction. Keep the logo small and test
              with your phone before sharing.
            </p>
          </>
        )}
        {tab === 'Level' && (
          <Field label="Error correction">
            <select
              value={design.logo ? 'H' : settings.correction}
              disabled={!!design.logo}
              onChange={(e) =>
                update('correction', e.target.value as QRSettings['correction'])
              }
            >
              <option value="L">Smallest — Low (7%)</option>
              <option value="M">Balanced — Medium (15%)</option>
              <option value="Q">Extra protection — Quartile (25%)</option>
              <option value="H">Best protection — High (30%)</option>
            </select>
            <small>
              {design.logo
                ? 'High correction is required while a logo is selected.'
                : 'Higher correction improves damage resistance but makes a denser pattern.'}
            </small>
          </Field>
        )}
      </div>
    </>
  );
}
