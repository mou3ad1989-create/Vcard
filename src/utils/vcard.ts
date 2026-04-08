/**
 * vcard.ts — Generates RFC 6350-compliant vCard 3.0 strings
 * (the same format produced by Python's `segno` / `vobject` libraries)
 *
 * vCard fields map directly to the SQLite contacts table columns.
 */

import { Contact } from '../types/contact';

// ── Escape special vCard characters ─────────────────────────────────────────
function escapeVCard(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

// ── Build vCard 3.0 string ───────────────────────────────────────────────────
export function buildVCard(contact: Contact): string {
  const lines: string[] = [];

  lines.push('BEGIN:VCARD');
  lines.push('VERSION:3.0');

  // Full name + structured name (Last;First)
  const nameParts = contact.fullName.trim().split(/\s+/);
  const firstName = nameParts.slice(0, -1).join(' ');
  const lastName = nameParts[nameParts.length - 1] ?? '';
  lines.push(`FN:${escapeVCard(contact.fullName)}`);
  lines.push(`N:${escapeVCard(lastName)};${escapeVCard(firstName)};;;`);

  if (contact.jobTitle) {
    lines.push(`TITLE:${escapeVCard(contact.jobTitle)}`);
  }
  if (contact.company) {
    lines.push(`ORG:${escapeVCard(contact.company)}`);
  }
  if (contact.phone) {
    lines.push(`TEL;TYPE=CELL,VOICE:${escapeVCard(contact.phone)}`);
  }
  if (contact.email) {
    lines.push(`EMAIL;TYPE=INTERNET:${escapeVCard(contact.email)}`);
  }
  if (contact.linkedIn) {
    const url = contact.linkedIn.startsWith('http')
      ? contact.linkedIn
      : `https://linkedin.com/in/${contact.linkedIn}`;
    lines.push(`URL;TYPE=LinkedIn:${escapeVCard(url)}`);
  }
  if (contact.website) {
    const url = contact.website.startsWith('http')
      ? contact.website
      : `https://${contact.website}`;
    lines.push(`URL;TYPE=Website:${escapeVCard(url)}`);
  }
  if (contact.location) {
    lines.push(`ADR;TYPE=WORK:;;${escapeVCard(contact.location)};;;;`);
  }
  if (contact.bio) {
    lines.push(`NOTE:${escapeVCard(contact.bio)}`);
  }

  lines.push(`REV:${new Date(contact.updatedAt).toISOString().replace(/[-:]/g, '').split('.')[0]}Z`);
  lines.push('END:VCARD');

  return lines.join('\r\n');
}

// ── Trigger VCF file download ────────────────────────────────────────────────
export function downloadVCF(contact: Contact): void {
  const vcf = buildVCard(contact);
  const blob = new Blob([vcf], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${contact.fullName.replace(/\s+/g, '_')}.vcf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ── Copy vCard string to clipboard ──────────────────────────────────────────
export async function copyVCardToClipboard(contact: Contact): Promise<void> {
  await navigator.clipboard.writeText(buildVCard(contact));
}

// ── Generate shareable URL (deep-link to viewer with encoded data) ────────────
export function generateShareUrl(contact: Contact): string {
  const payload = btoa(encodeURIComponent(JSON.stringify(contact)));
  return `${window.location.origin}${window.location.pathname}?card=${payload}`;
}

// ── Parse shared card from URL param ────────────────────────────────────────
export function parseSharedCard(param: string): Contact | null {
  try {
    return JSON.parse(decodeURIComponent(atob(param))) as Contact;
  } catch {
    return null;
  }
}
