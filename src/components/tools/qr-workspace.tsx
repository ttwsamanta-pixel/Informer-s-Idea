'use client';
import { trackEvent } from '@/lib/analytics-client';
import { useState } from 'react';
import { QRCustomizer } from './qr-customizer';
import {
  defaultQRDesign,
  renderQR,
  qrRaster,
} from '@/lib/processing/qr-design';
import { QrCode, Download } from 'lucide-react';
import type { ToolDefinition } from '@/types/tools';
import {
  defaultQRSettings,
  qrPayload,
  type QRSettings,
} from '@/lib/processing/qr';
import { download } from '@/lib/processing/files';
import { Field, ErrorMessage, PrivacyNotice } from './shared';
export default function QRWorkspace({ tool }: { tool: ToolDefinition }) {
  const [settings, setSettings] = useState(defaultQRSettings);
  const [design, setDesign] = useState(defaultQRDesign);
  const [format, setFormat] = useState<'png' | 'jpeg' | 'svg'>('png');
  const [png, setPng] = useState('');
  const [svg, setSvg] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const update = <K extends keyof QRSettings>(k: K, v: QRSettings[K]) => {
    setSettings((s) => ({ ...s, [k]: v }));
    setPng('');
    setSvg('');
  };
  const op = tool.operation;
  const field = (
    label: string,
    key:
      | 'content'
      | 'ssid'
      | 'password'
      | 'name'
      | 'phone'
      | 'email'
      | 'latitude'
      | 'longitude',
    type = 'text',
  ) => (
    <Field label={label}>
      <input
        type={type}
        value={settings[key]}
        onChange={(e) => update(key, e.target.value)}
      />
    </Field>
  );
  return (
    <div className="workspace qr-workspace">
      <div className="workspace-card qr-result">
        <h2>3. Preview & download</h2>
        <div className="qr-preview">
          {png ? (
            <img src={png} alt="Generated QR code" />
          ) : (
            <div className="empty-state" style={{ border: 0 }}>
              <QrCode size={52} />
              <h3>A scan away from something useful.</h3>
              <p>Add your details, then generate your code.</p>
            </div>
          )}
        </div>
        {png && (
          <p className="tool-note" role="status">
            Scan check passed. Test on your phone before printing.
          </p>
        )}
        <div className="field-row">
          <Field label="Download format">
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as typeof format)}
            >
              <option value="png">PNG</option>
              <option value="svg">SVG (vector)</option>
              <option value="jpeg">JPEG</option>
            </select>
          </Field>
          <Field label="Image size">
            <select
              disabled={busy}
              value={settings.size}
              onChange={(e) => update('size', Number(e.target.value))}
            >
              {[256, 512, 1000, 1024, 2048].map((size) => (
                <option key={size} value={size}>
                  {size} × {size} px
                </option>
              ))}
            </select>
          </Field>
        </div>
        <button
          className="button primary full-width"
          disabled={!png || busy}
          onClick={async () => {
            setBusy(true);
            try {
              if (format === 'svg')
                download(
                  new Blob([svg], { type: 'image/svg+xml' }),
                  'qr-code.svg',
                );
              else {
                const data =
                  format === 'png'
                    ? png
                    : await qrRaster(svg, settings.size, 'jpeg');
                download(
                  await (await fetch(data)).blob(),
                  `qr-code.${format === 'jpeg' ? 'jpg' : 'png'}`,
                );
              }
            } catch {
              setError('Could not download the QR code. Please try again.');
            } finally {
              setBusy(false);
            }
          }}
        >
          <Download size={16} />
          Download QR code
        </button>
        <PrivacyNotice />
        <ErrorMessage message={error} />
        <p className="tool-note">
          Use a dark foreground on a light background and test scanning before
          printing. Your QR code has no expiry and no tracking redirect.
        </p>
      </div>
      <div className="workspace-card">
        <h2>1. Add content</h2>
        <fieldset disabled={busy} style={{ border: 0, padding: 0, margin: 0 }}>
          {op === 'wifi' ? (
            <>
              {field('Network name (SSID)', 'ssid')}
              {field('WiFi password', 'password', 'password')}
              <Field label="Security">
                <select
                  value={settings.security}
                  onChange={(e) => update('security', e.target.value)}
                >
                  <option value="WPA">WPA / WPA2 / WPA3</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">Open network</option>
                </select>
              </Field>
            </>
          ) : op === 'vcard' ? (
            <>
              {field('Full name', 'name')}
              {field('Phone number', 'phone')}
              {field('Email address', 'email', 'email')}
            </>
          ) : op === 'location' ? (
            <>
              {field('Latitude', 'latitude')}
              {field('Longitude', 'longitude')}
            </>
          ) : (
            <>
              {['phone', 'sms'].includes(op) && field('Phone number', 'phone')}
              {op === 'email' && field('Email address', 'email', 'email')}
              {op !== 'phone' && (
                <Field
                  label={
                    op === 'url'
                      ? 'Website URL'
                      : op === 'email' || op === 'sms'
                        ? 'Message'
                        : 'Text or website URL'
                  }
                >
                  <textarea
                    rows={4}
                    value={settings.content}
                    onChange={(e) => update('content', e.target.value)}
                    placeholder={
                      op === 'url'
                        ? 'https://example.com'
                        : 'Enter your content…'
                    }
                  />
                </Field>
              )}
            </>
          )}
          <QRCustomizer
            design={design}
            settings={settings}
            update={update}
            onError={setError}
            change={(value) => {
              setDesign(value);
              setPng('');
              setSvg('');
            }}
          />
          <button
            className="button primary full-width"
            disabled={busy}
            onClick={async () => {
              setError('');
              setBusy(true);
              try {
                void trackEvent('tool_started', tool.slug);
                const payload = qrPayload(op, settings);
                const { BrowserQRCodeReader } = await import('@zxing/browser');
                const reader = new BrowserQRCodeReader();
                let verified = false;
                for (const mask of [
                  undefined,
                  0,
                  1,
                  2,
                  3,
                  4,
                  5,
                  6,
                  7,
                ] as const) {
                  const output = renderQR(payload, settings, design, mask);
                  const image = await qrRaster(output, settings.size);
                  try {
                    const result = await reader.decodeFromImageUrl(design.transparent ? await qrRaster(output, settings.size, 'jpeg') : image);
                    if (result.getText() !== payload) continue;
                    setPng(image);
                    setSvg(output);
                    verified = true;
                    break;
                  } catch {
                    /* Try another QR mask without changing the chosen design. */
                  }
                }
                if (!verified)
                  throw new Error(
                    'This design could not be scanned. Use darker colors, a light background, square eyes, or a smaller logo, then try again.',
                  );
                void trackEvent('tool_completed', tool.slug);
              } catch (e) {
                void trackEvent('tool_error', tool.slug);
                setError(
                  e instanceof Error
                    ? e.message
                    : 'Could not generate your QR code. Try shorter content.',
                );
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? 'Generating…' : 'Generate QR code'}
          </button>
        </fieldset>
      </div>
    </div>
  );
}
