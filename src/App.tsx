import React, { useState, useEffect, useCallback } from 'react';
import {
  CreditCard, Plus, BookOpen, QrCode,
  ChevronRight, Sparkles, Menu, X,
  Database, Shield, Smartphone
} from 'lucide-react';
import { Contact, ContactFormData } from './types/contact';
import {
  getAllContacts, getActiveContact, saveContact, getActiveContactId
} from './utils/db';
import { parseSharedCard } from './utils/vcard';
import { ContactForm } from './components/ContactForm';
import { QRCard } from './components/QRCard';
import { SavedCards } from './components/SavedCards';
import { SharedCardViewer } from './components/SharedCardViewer';
import { ToastContainer, useToast } from './components/Toast';
import { Badge } from './components/ui/Badge';
import { Button } from './components/ui/Button';

type Tab = 'create' | 'preview' | 'saved';

// ─── Sidebar Navigation ────────────────────────────────────────────────────
interface SidebarProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  savedCount: number;
  hasActiveCard: boolean;
  open: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  activeTab, onTabChange, savedCount, hasActiveCard, open, onClose
}) => {
  const navItems = [
    {
      id: 'create' as Tab,
      label: 'Create Card',
      icon: Plus,
      badge: null,
      description: 'Fill in your details',
    },
    {
      id: 'preview' as Tab,
      label: 'QR Preview',
      icon: QrCode,
      badge: hasActiveCard ? 'Ready' : null,
      badgeVariant: 'emerald' as const,
      description: 'View & share your QR code',
      disabled: !hasActiveCard,
    },
    {
      id: 'saved' as Tab,
      label: 'Saved Cards',
      icon: BookOpen,
      badge: savedCount > 0 ? String(savedCount) : null,
      badgeVariant: 'indigo' as const,
      description: 'Manage multiple cards',
    },
  ];

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={`
          fixed top-0 left-0 h-full w-72 bg-slate-900 border-r border-slate-800
          flex flex-col z-50 transition-transform duration-300
          lg:relative lg:translate-x-0 lg:z-auto
          ${open ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Logo */}
        <div className="p-5 border-b border-slate-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
                <CreditCard size={18} className="text-white" />
              </div>
              <div>
                <h1 className="text-sm font-bold text-white leading-tight">
                  Digital Business
                </h1>
                <p className="text-xs text-indigo-400 font-semibold">Card Maker</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="lg:hidden w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          <p className="text-xs font-bold text-slate-600 uppercase tracking-widest px-3 py-2">
            Navigation
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (!item.disabled) {
                    onTabChange(item.id);
                    onClose();
                  }
                }}
                disabled={item.disabled}
                className={`
                  w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left
                  transition-all duration-200 group
                  ${isActive
                    ? 'bg-indigo-600/20 border border-indigo-500/30 text-indigo-300'
                    : item.disabled
                    ? 'opacity-40 cursor-not-allowed text-slate-500'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }
                `}
              >
                <div className={`
                  w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors
                  ${isActive ? 'bg-indigo-500/30' : 'bg-slate-800 group-hover:bg-slate-700'}
                `}>
                  <Icon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">{item.label}</span>
                    {item.badge && (
                      <Badge variant={item.badgeVariant ?? 'indigo'}>
                        {item.badge}
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 truncate">{item.description}</p>
                </div>
                {isActive && <ChevronRight size={14} className="text-indigo-400" />}
              </button>
            );
          })}
        </nav>

        {/* Info Box */}
        <div className="p-4 border-t border-slate-800">
          <div className="bg-slate-800/60 rounded-xl p-4 space-y-2">
            <p className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Sparkles size={12} className="text-amber-400" /> How it works
            </p>
            <div className="space-y-1.5 text-xs text-slate-500">
              <p className="flex items-start gap-1.5">
                <span className="text-indigo-400 font-bold mt-0.5">1.</span>
                Fill in your contact details
              </p>
              <p className="flex items-start gap-1.5">
                <span className="text-indigo-400 font-bold mt-0.5">2.</span>
                Your QR code is generated instantly
              </p>
              <p className="flex items-start gap-1.5">
                <span className="text-indigo-400 font-bold mt-0.5">3.</span>
                Others scan it — phone saves contact automatically
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-3 text-xs text-slate-600">
            <span className="flex items-center gap-1">
              <Database size={10} /> LocalStorage
            </span>
            <span className="flex items-center gap-1">
              <Shield size={10} /> vCard 3.0
            </span>
            <span className="flex items-center gap-1">
              <Smartphone size={10} /> Mobile-ready
            </span>
          </div>
        </div>
      </aside>
    </>
  );
};

// ─── Main App ───────────────────────────────────────────────────────────────
export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('create');
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [activeContact, setActiveContact] = useState<Contact | null>(null);
  const [saving, setSaving] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sharedCard, setSharedCard] = useState<Contact | null>(null);
  const { toasts, addToast, dismissToast } = useToast();

  // Check URL for shared card
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cardParam = params.get('card');
    if (cardParam) {
      const parsed = parseSharedCard(cardParam);
      if (parsed) {
        setSharedCard(parsed);
      }
    }
  }, []);

  // Load from localStorage on mount
  useEffect(() => {
    const all = getAllContacts();
    setContacts(all);
    const active = getActiveContact();
    if (active) {
      setActiveContact(active);
    }
  }, []);

  const handleSave = useCallback(
    async (data: ContactFormData) => {
      setSaving(true);
      await new Promise((r) => setTimeout(r, 600)); // UX delay

      const existingId = activeContact?.id;
      const saved = saveContact(data, existingId);

      const all = getAllContacts();
      setContacts(all);
      setActiveContact(saved);
      setSaving(false);

      addToast(
        'success',
        existingId ? '✅ Card Updated!' : '🎉 Card Created!',
        'Your QR code is ready to share.'
      );
      setActiveTab('preview');
    },
    [activeContact, addToast]
  );

  const handleDelete = useCallback(
    (id: string) => {
      const all = getAllContacts();
      setContacts(all);
      if (activeContact?.id === id) {
        const newActive = all[0] ?? null;
        setActiveContact(newActive);
        if (!newActive) setActiveTab('create');
      }
      addToast('info', 'Card Deleted', 'The business card has been removed.');
    },
    [activeContact, addToast]
  );

  const handleSelectCard = useCallback((contact: Contact) => {
    setActiveContact(contact);
    setActiveTab('preview');
  }, []);

  // Shared card view (User B experience)
  if (sharedCard) {
    return (
      <SharedCardViewer
        contact={sharedCard}
        onBack={() => {
          setSharedCard(null);
          window.history.replaceState({}, '', window.location.pathname);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        savedCount={contacts.length}
        hasActiveCard={!!activeContact}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-4 py-3 flex items-center gap-3">
          {/* Hamburger (mobile) */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-all"
          >
            <Menu size={18} />
          </button>

          {/* Page Title */}
          <div className="flex items-center gap-2 flex-1">
            <div className="lg:hidden w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
              <CreditCard size={14} className="text-white" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">
                {activeTab === 'create' && '✏️ Create Business Card'}
                {activeTab === 'preview' && '📱 Your QR Business Card'}
                {activeTab === 'saved' && '📚 Saved Cards'}
              </h2>
              <p className="text-xs text-slate-500 hidden sm:block">
                {activeTab === 'create' && 'Enter your details to generate a vCard QR code'}
                {activeTab === 'preview' && 'Share this QR code — phones save it as a contact instantly'}
                {activeTab === 'saved' && `${contacts.length} card${contacts.length !== 1 ? 's' : ''} stored locally`}
              </p>
            </div>
          </div>

          {/* Header Actions */}
          {activeTab === 'preview' && activeContact && (
            <Badge variant="emerald">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live
              </span>
            </Badge>
          )}
        </header>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-2xl mx-auto w-full px-4 py-6">

            {/* ── CREATE TAB ─────────────────────────────────────── */}
            {activeTab === 'create' && (
              <div className="animate-fade-in-up space-y-6">
                {/* Intro Banner */}
                <div className="bg-gradient-to-r from-indigo-900/40 to-violet-900/40 border border-indigo-500/20 rounded-2xl p-4 flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
                    <Sparkles size={18} className="text-indigo-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-indigo-300">
                      Build your Digital Business Card
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                      Fill in your details below. A QR code encoding your contact info
                      as a <strong className="text-indigo-400">vCard 3.0</strong> file will
                      be generated — anyone who scans it can save you instantly on their phone.
                    </p>
                  </div>
                </div>

                {/* Form */}
                <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5">
                  <ContactForm
                    initialData={activeContact ?? undefined}
                    onSave={handleSave}
                    saving={saving}
                  />
                </div>

                {/* Tech Stack Note */}
                <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Database size={12} /> Data Storage Info
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Your contact data is stored in{' '}
                    <code className="text-slate-400 bg-slate-800 px-1 py-0.5 rounded text-xs">localStorage</code>{' '}
                    — equivalent to a local SQLite database. The QR code encodes a full{' '}
                    <code className="text-slate-400 bg-slate-800 px-1 py-0.5 rounded text-xs">vCard 3.0</code>{' '}
                    string, so iOS and Android phones natively recognize it as a contact.
                  </p>
                </div>
              </div>
            )}

            {/* ── PREVIEW TAB ────────────────────────────────────── */}
            {activeTab === 'preview' && (
              <div className="animate-fade-in-up">
                {activeContact ? (
                  <QRCard
                    contact={activeContact}
                    onEdit={() => setActiveTab('create')}
                  />
                ) : (
                  <div className="text-center py-20 space-y-4">
                    <div className="w-20 h-20 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto">
                      <QrCode size={36} className="text-slate-600" />
                    </div>
                    <div>
                      <h3 className="text-slate-300 font-bold text-lg">No card yet</h3>
                      <p className="text-slate-500 text-sm mt-1">
                        Create your business card first to generate a QR code.
                      </p>
                    </div>
                    <Button
                      variant="primary"
                      icon={Plus}
                      onClick={() => setActiveTab('create')}
                    >
                      Create My Card
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* ── SAVED TAB ──────────────────────────────────────── */}
            {activeTab === 'saved' && (
              <div className="animate-fade-in-up space-y-5">
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-slate-200 font-bold text-base">All Saved Cards</h3>
                    <p className="text-slate-500 text-xs mt-0.5">
                      Stored in your browser's local storage
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    icon={Plus}
                    size="sm"
                    onClick={() => {
                      setActiveContact(null);
                      setActiveTab('create');
                    }}
                  >
                    New Card
                  </Button>
                </div>

                {/* Cards List */}
                <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4">
                  <SavedCards
                    contacts={contacts}
                    activeId={getActiveContactId()}
                    onSelect={handleSelectCard}
                    onDelete={handleDelete}
                  />
                </div>

                {/* SQLite Schema Reference */}
                {contacts.length > 0 && (
                  <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                      <Database size={12} /> SQLite Schema (Equivalent)
                    </p>
                    <pre className="text-xs text-slate-500 leading-relaxed overflow-x-auto font-mono bg-slate-950/60 rounded-lg p-3">
{`CREATE TABLE contacts (
  id           TEXT PRIMARY KEY,
  full_name    TEXT NOT NULL,
  job_title    TEXT,
  company      TEXT,
  phone        TEXT,
  email        TEXT,
  linkedin     TEXT,
  website      TEXT,
  location     TEXT,
  bio          TEXT,
  avatar_color TEXT DEFAULT 'from-indigo-500 to-violet-600',
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL
);`}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Tab Bar (Mobile) */}
        <div className="lg:hidden sticky bottom-0 z-30 bg-slate-900/90 backdrop-blur-md border-t border-slate-800">
          <div className="flex">
            {[
              { id: 'create' as Tab, icon: Plus, label: 'Create' },
              { id: 'preview' as Tab, icon: QrCode, label: 'QR Code' },
              { id: 'saved' as Tab, icon: BookOpen, label: 'Saved' },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const isDisabled = item.id === 'preview' && !activeContact;
              return (
                <button
                  key={item.id}
                  onClick={() => !isDisabled && setActiveTab(item.id)}
                  disabled={isDisabled}
                  className={`
                    flex-1 flex flex-col items-center justify-center py-3 gap-1
                    transition-colors duration-200
                    ${isActive ? 'text-indigo-400' : isDisabled ? 'text-slate-700' : 'text-slate-500 hover:text-slate-300'}
                  `}
                >
                  <Icon size={20} />
                  <span className="text-xs font-medium">{item.label}</span>
                  {isActive && (
                    <div className="absolute bottom-0 h-0.5 w-8 bg-indigo-500 rounded-full" />
                  )}
                  {item.id === 'saved' && contacts.length > 0 && (
                    <span className="absolute top-2 right-[calc(50%-20px)] w-4 h-4 rounded-full bg-indigo-600 text-white text-xs flex items-center justify-center leading-none">
                      {contacts.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
