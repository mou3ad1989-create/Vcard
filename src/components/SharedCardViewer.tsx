import React from 'react';
import QRCode from 'react-qr-code';
import {
  Phone, Mail, Globe, MapPin, Building2,
  Download, ArrowLeft, User, ExternalLink, Briefcase
} from 'lucide-react';
import { Contact } from '../types/contact';
import { downloadVCF, buildVCard } from '../utils/vcard';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

interface SharedCardViewerProps {
  contact: Contact;
  onBack: () => void;
}

export const SharedCardViewer: React.FC<SharedCardViewerProps> = ({ contact, onBack }) => {
  const initials = contact.fullName
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? '')
    .join('');

  const vCardString = buildVCard(contact);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Top Bar */}
      <div className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-4 py-3 flex items-center gap-3">
        <button
          onClick={onBack}
          className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-all"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-sm font-bold text-white">Shared Business Card</h1>
          <p className="text-xs text-slate-500">via Digital Card QR</p>
        </div>
        <Badge variant="emerald">Live Preview</Badge>
      </div>

      <div className="flex-1 max-w-sm mx-auto w-full px-4 py-6 space-y-5">
        {/* Hero Card */}
        <div className="rounded-3xl overflow-hidden border border-slate-700 shadow-2xl shadow-black/50">
          {/* Gradient Header */}
          <div className={`bg-gradient-to-br ${contact.avatarColor} p-8 relative overflow-hidden`}>
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full" />
            <div className="absolute -bottom-6 -left-6 w-28 h-28 bg-white/10 rounded-full" />
            <div className="absolute top-4 right-4 w-16 h-16 bg-white/5 rounded-full" />

            <div className="relative flex flex-col items-center text-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-white font-bold text-3xl border-2 border-white/30 shadow-xl">
                {initials || <User size={36} />}
              </div>
              <div>
                <h2 className="text-white font-extrabold text-2xl leading-tight">
                  {contact.fullName}
                </h2>
                {contact.jobTitle && (
                  <p className="text-white/80 text-base font-medium mt-1">
                    {contact.jobTitle}
                  </p>
                )}
                {contact.company && (
                  <p className="text-white/65 text-sm mt-0.5 flex items-center justify-center gap-1">
                    <Building2 size={13} />
                    {contact.company}
                  </p>
                )}
                {contact.location && (
                  <p className="text-white/50 text-xs mt-1 flex items-center justify-center gap-1">
                    <MapPin size={11} />
                    {contact.location}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Contact Links */}
          <div className="bg-slate-800/90 divide-y divide-slate-700/50">
            {contact.phone && (
              <a
                href={`tel:${contact.phone}`}
                className="flex items-center gap-4 px-5 py-4 hover:bg-slate-700/40 transition-colors group"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-700 group-hover:bg-indigo-600 flex items-center justify-center transition-colors shadow-md">
                  <Phone size={16} className="text-slate-300" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium">Phone</p>
                  <p className="text-sm font-semibold text-slate-200">{contact.phone}</p>
                </div>
              </a>
            )}
            {contact.email && (
              <a
                href={`mailto:${contact.email}`}
                className="flex items-center gap-4 px-5 py-4 hover:bg-slate-700/40 transition-colors group"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-700 group-hover:bg-indigo-600 flex items-center justify-center transition-colors shadow-md">
                  <Mail size={16} className="text-slate-300" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium">Email</p>
                  <p className="text-sm font-semibold text-slate-200">{contact.email}</p>
                </div>
              </a>
            )}
            {contact.linkedIn && (
              <a
                href={
                  contact.linkedIn.startsWith('http')
                    ? contact.linkedIn
                    : `https://linkedin.com/in/${contact.linkedIn}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 px-5 py-4 hover:bg-slate-700/40 transition-colors group"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-700 group-hover:bg-blue-600 flex items-center justify-center transition-colors shadow-md">
                  <Globe size={16} className="text-slate-300" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-slate-500 font-medium">LinkedIn</p>
                  <p className="text-sm font-semibold text-slate-200 flex items-center gap-1">
                    View Profile <ExternalLink size={11} className="text-slate-500" />
                  </p>
                </div>
              </a>
            )}
            {contact.website && (
              <a
                href={
                  contact.website.startsWith('http')
                    ? contact.website
                    : `https://${contact.website}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 px-5 py-4 hover:bg-slate-700/40 transition-colors group"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-700 group-hover:bg-emerald-600 flex items-center justify-center transition-colors shadow-md">
                  <Globe size={16} className="text-slate-300" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-slate-500 font-medium">Website</p>
                  <p className="text-sm font-semibold text-slate-200 flex items-center gap-1 truncate">
                    {contact.website.replace(/^https?:\/\//, '')}
                    <ExternalLink size={11} className="text-slate-500 flex-shrink-0" />
                  </p>
                </div>
              </a>
            )}
            {contact.bio && (
              <div className="flex items-start gap-4 px-5 py-4">
                <div className="w-10 h-10 rounded-xl bg-slate-700 flex items-center justify-center shadow-md flex-shrink-0 mt-0.5">
                  <Briefcase size={16} className="text-slate-300" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium">About</p>
                  <p className="text-sm text-slate-300 leading-relaxed">{contact.bio}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Save Contact CTA */}
        <div className="bg-gradient-to-br from-emerald-900/40 to-teal-900/40 border border-emerald-500/30 rounded-2xl p-5 text-center space-y-4">
          <div>
            <h3 className="text-emerald-300 font-bold text-base">💾 Save This Contact</h3>
            <p className="text-slate-400 text-xs mt-1">
              Download the VCF file or scan the QR code with your phone camera
            </p>
          </div>
          <Button
            variant="success"
            icon={Download}
            fullWidth
            size="lg"
            onClick={() => downloadVCF(contact)}
          >
            Download VCF Contact File
          </Button>
        </div>

        {/* Mini QR */}
        <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 text-center">
          <p className="text-xs text-slate-500 mb-3 font-medium uppercase tracking-wider">
            QR Code — Scan to Save Contact
          </p>
          <div className="flex justify-center">
            <div className="bg-white p-3 rounded-xl shadow-lg inline-block">
              <QRCode value={vCardString} size={160} level="M" />
            </div>
          </div>
          <p className="text-xs text-slate-600 mt-3">
            vCard 3.0 · RFC 6350 compliant
          </p>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-slate-700 pb-4">
          Created with Digital Business Card QR · 2025
        </p>
      </div>
    </div>
  );
};
