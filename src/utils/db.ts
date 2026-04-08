/**
 * db.ts — localStorage-based persistence layer (mirrors SQLite table structure)
 *
 * SQLite equivalent schema:
 * CREATE TABLE contacts (
 *   id          TEXT PRIMARY KEY,
 *   full_name   TEXT NOT NULL,
 *   job_title   TEXT,
 *   company     TEXT,
 *   phone       TEXT,
 *   email       TEXT,
 *   linkedin    TEXT,
 *   website     TEXT,
 *   location    TEXT,
 *   bio         TEXT,
 *   avatar_color TEXT DEFAULT '#6366f1',
 *   created_at  TEXT NOT NULL,
 *   updated_at  TEXT NOT NULL
 * );
 */

import { Contact, ContactFormData } from '../types/contact';

const DB_KEY = 'digital_biz_card_db';
const ACTIVE_KEY = 'digital_biz_card_active_id';

function generateId(): string {
  return `card_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function now(): string {
  return new Date().toISOString();
}

// ── Read all contacts ────────────────────────────────────────────────────────
export function getAllContacts(): Contact[] {
  try {
    const raw = localStorage.getItem(DB_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

// ── Read single contact ──────────────────────────────────────────────────────
export function getContactById(id: string): Contact | null {
  return getAllContacts().find((c) => c.id === id) ?? null;
}

// ── Save (insert or update) ──────────────────────────────────────────────────
export function saveContact(data: ContactFormData, existingId?: string): Contact {
  const contacts = getAllContacts();
  const ts = now();

  if (existingId) {
    const idx = contacts.findIndex((c) => c.id === existingId);
    if (idx !== -1) {
      const updated: Contact = { ...contacts[idx], ...data, updatedAt: ts };
      contacts[idx] = updated;
      localStorage.setItem(DB_KEY, JSON.stringify(contacts));
      return updated;
    }
  }

  const newContact: Contact = {
    id: generateId(),
    ...data,
    createdAt: ts,
    updatedAt: ts,
  };
  contacts.push(newContact);
  localStorage.setItem(DB_KEY, JSON.stringify(contacts));
  setActiveContactId(newContact.id);
  return newContact;
}

// ── Delete contact ───────────────────────────────────────────────────────────
export function deleteContact(id: string): void {
  const contacts = getAllContacts().filter((c) => c.id !== id);
  localStorage.setItem(DB_KEY, JSON.stringify(contacts));
  if (getActiveContactId() === id) {
    localStorage.removeItem(ACTIVE_KEY);
  }
}

// ── Active card pointer (mimics a "sessions" or "settings" table) ────────────
export function getActiveContactId(): string | null {
  return localStorage.getItem(ACTIVE_KEY);
}

export function setActiveContactId(id: string): void {
  localStorage.setItem(ACTIVE_KEY, id);
}

export function getActiveContact(): Contact | null {
  const id = getActiveContactId();
  return id ? getContactById(id) : null;
}
