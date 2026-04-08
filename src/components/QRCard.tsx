import React, { useRef, useState } from 'react';
import QRCode from 'react-qr-code';
import {
  Download, Copy, Share2, Phone, Mail, Globe,
  MapPin, Briefcase, Building2, CheckCircle, ExternalLink, User
} from 'lucide-react';
import { Contact } from '../types/contact';
import { buildVCard, downloadVCF, generateShareUrl } from '../utils/vcard';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

interface QRCardProps {
  contact: Contact;
  onEdit?: () => void;
}

export const QRCard: React.FC<QRCardProps> = ({ contact, onEdit }) => {
  const [copied, setCopied] = useState<'url' | 'vcard' | null>(null);
  const qrRef = useRef<HTMLDivElement>(null);

  const vCardString = buildVCard(contact);
  const shareUrl = generateShareUrl(contact);

  const initials = contact.fullName
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? '')
    .join('');

  const handleCopyUrl = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied('url');
    setTimeout(() => setCopied(null), 2500);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${contact.fullName}'s Business Card`,
          text: `Connect with ${contact.fullName}${contact.jobTitle ? ` — ${contact.jobTitle}` : ''}`,
          url: shareUrl,
        });
      } catch {
        // user cancelled
      }
    } else {
      handleCopyUrl();
    }
  };

  const handleDownloadQR = () => {
    const svg = qrRef.current?.querySelector('svg');
    if (!svg) return;
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svg);
    const canvas = document.createElement('canvas');
    const img = new Image();
    const size = 512;
    canvas.width = size;
    canvas.height = size;
    img.onload = () => {
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(img, 0, 0, size, size);
      const link = document.createElement('a');
      link.download = `${contact.fullName.replace(/\s+/g, '_')}_QR.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgStr)}`;
  };

  return (
    <div className="space-y-5">
      {/* Digital Business Card Preview */}
      <div className="rounded-2xl overflow-hidden border border-slate-700 shadow-2xl">
        {/* Card Header with gradient */}
        <div className={`bg-gradient-to-br ${contact.avatarColor} p-6 relative overflow-hidden`}>
          {/* Decorative circles */}
          <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full" />
          <div className="absolute -bottom-4 -left-4 w-20 h-20 bg-white/10 rounded-full" />

          <div className="relative flex items-start gap-4">
            {/* Avatar */}
            <div className="flex-shrink-0 w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-white font-bold text-2xl border border-white/30 shadow-lg">
              {initials || <User size={28} />}
            </div>

            <div className="flex-1 min-w-0">
              <h2 className="text-white font-bold text-xl leading-tight truncate">
                {contact.fullName || 'Your Name'}
              </h2>
              {contact.jobTitle && (
                <p className="text-white/80 text-sm font-medium mt-0.5 truncate">
                  {contact.jobTitle}
                </p>
              )}
              {contact.company && (
                <p className="text-white/65 text-xs mt-0.5 truncate flex items-center gap-1">
                  <Building2 size={11} />
                  {contact.company}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Contact Details */}
        <div className="bg-slate-800/80 p-4 space-y-2.5">
          {contact.phone && (
            <a
              href={`tel:${contact.phone}`}
              className="flex items-center gap-3 text-slate-300 hover:text-white transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-slate-700 group-hover:bg-indigo-600 flex items-center justify-center transition-colors">
                <Phone size={14} />
              </div>
              <span className="text-sm font-medium">{contact.phone}</span>
            </a>
          )}
          {contact.email && (
            <a
              href={`mailto:${contact.email}`}
              className="flex items-center gap-3 text-slate-300 hover:text-white transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-slate-700 group-hover:bg-indigo-600 flex items-center justify-center transition-colors">
                <Mail size={14} />
              </div>
              <span className="text-sm font-medium truncate">{contact.email}</span>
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
              className="flex items-center gap-3 text-slate-300 hover:text-white transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-slate-700 group-hover:bg-blue-600 flex items-center justify-center transition-colors">
                <Globe size={14} />
              </div>
              <span className="text-sm font-medium flex items-center gap-1">
                LinkedIn Profile <ExternalLink size={11} className="text-slate-500" />
              </span>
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
              className="flex items-center gap-3 text-slate-300 hover:text-white transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-slate-700 group-hover:bg-emerald-600 flex items-center justify-center transition-colors">
                <Globe size={14} />
              </div>
              <span className="text-sm font-medium truncate flex items-center gap-1">
                {contact.website.replace(/^https?:\/\//, '')} <ExternalLink size={11} className="text-slate-500" />
              </span>
            </a>
          )}
          {contact.location && (
            <div className="flex items-center gap-3 text-slate-400">
              <div className="w-8 h-8 rounded-lg bg-slate-700 flex items-center justify-center">
                <MapPin size={14} />
              </div>
              <span className="text-sm">{contact.location}</span>
            </div>
          )}
          {contact.bio && (
            <div className="flex items-start gap-3 text-slate-400 pt-1 border-t border-slate-700">
              <div className="w-8 h-8 rounded-lg bg-slate-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Briefcase size={14} />
              </div>
              <p className="text-xs leading-relaxed text-slate-400 italic">{contact.bio}</p>
            </div>
          )}
        </div>
      </div>

      {/* QR Code Section */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
            QR Code — vCard Format
          </h3>
          <Badge variant="emerald">Scan to Save</Badge>
        </div>

        {/* QR Code display */}
        <div className="flex justify-center mb-4" ref={qrRef}>
          <div className="bg-white p-4 rounded-2xl shadow-lg shadow-black/30 inline-block">
            <QRCode
              value={vCardString}
              size={200}
              level="M"
              style={{ display: 'block' }}
            />
          </div>
        </div>

        <p className="text-center text-xs text-slate-500 mb-4">
          📱 Point your phone camera at this code to instantly save the contact
        </p>

        {/* Action buttons */}
        <div className="space-y-2">
          <Button
            variant="success"
            icon={Download}
            fullWidth
            size="lg"
            onClick={() => downloadVCF(contact)}
          >
            Download VCF Contact File
          </Button>

          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="secondary"
              icon={copied === 'url' ? CheckCircle : Copy}
              size="md"
              onClick={handleCopyUrl}
              fullWidth
            >
              {copied === 'url' ? 'Copied!' : 'Copy Link'}
            </Button>
            <Button
              variant="secondary"
              icon={Share2}
              size="md"
              onClick={handleShare}
              fullWidth
            >
              Share Card
            </Button>
          </div>

          <Button
            variant="ghost"
            icon={Download}
            fullWidth
            onClick={handleDownloadQR}
          >
            Download QR as PNG
          </Button>

          {onEdit && (
            <Button variant="ghost" fullWidth onClick={onEdit}>
              ✏️ Edit Card
            </Button>
          )}
        </div>
      </div>

      {/* Metadata */}
      <div className="text-center text-xs text-slate-600 space-y-1">
        <p>Card ID: <code className="text-slate-500">{contact.id}</code></p>
        <p>
          Last updated:{' '}
          {new Date(contact.updatedAt).toLocaleString(undefined, {
            dateStyle: 'medium',
            timeStyle: 'short',
          })}
        </p>
      </div>
    </div>
  );
};
