import React, { useState } from 'react';
import { Contact } from '../types/contact';
import { deleteContact, setActiveContactId } from '../utils/db';
import { Trash2, Eye, User, Building2, CheckCircle } from 'lucide-react';

interface SavedCardsProps {
  contacts: Contact[];
  activeId: string | null;
  onSelect: (contact: Contact) => void;
  onDelete: (id: string) => void;
}

export const SavedCards: React.FC<SavedCardsProps> = ({
  contacts,
  activeId,
  onSelect,
  onDelete,
}) => {
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    if (confirmDelete === id) {
      deleteContact(id);
      onDelete(id);
      setConfirmDelete(null);
    } else {
      setConfirmDelete(id);
      setTimeout(() => setConfirmDelete(null), 3000);
    }
  };

  const handleSelect = (contact: Contact) => {
    setActiveContactId(contact.id);
    onSelect(contact);
  };

  if (contacts.length === 0) {
    return (
      <div className="text-center py-10 text-slate-500">
        <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto mb-3">
          <User size={28} className="text-slate-600" />
        </div>
        <p className="text-sm font-medium">No saved cards yet.</p>
        <p className="text-xs mt-1">Fill in your details and click "Save & Generate QR".</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {contacts.map((contact) => {
        const initials = contact.fullName
          .split(' ')
          .slice(0, 2)
          .map((n) => n[0]?.toUpperCase() ?? '')
          .join('');
        const isActive = contact.id === activeId;

        return (
          <div
            key={contact.id}
            className={`
              flex items-center gap-3 p-3 rounded-xl border transition-all duration-200
              ${
                isActive
                  ? 'border-indigo-500/50 bg-indigo-500/10'
                  : 'border-slate-700 bg-slate-800/40 hover:border-slate-600'
              }
            `}
          >
            {/* Avatar */}
            <div
              className={`flex-shrink-0 w-11 h-11 rounded-xl bg-gradient-to-br ${contact.avatarColor} flex items-center justify-center text-white font-bold text-sm shadow-md`}
            >
              {initials || <User size={18} />}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-semibold text-slate-200 truncate">
                  {contact.fullName}
                </p>
                {isActive && (
                  <CheckCircle size={13} className="text-indigo-400 flex-shrink-0" />
                )}
              </div>
              <p className="text-xs text-slate-500 truncate flex items-center gap-1">
                {contact.jobTitle && (
                  <>
                    <span>{contact.jobTitle}</span>
                    {contact.company && <span>·</span>}
                  </>
                )}
                {contact.company && (
                  <span className="flex items-center gap-0.5">
                    <Building2 size={10} />
                    {contact.company}
                  </span>
                )}
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                {new Date(contact.updatedAt).toLocaleDateString()}
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button
                onClick={() => handleSelect(contact)}
                className="w-8 h-8 rounded-lg bg-slate-700 hover:bg-indigo-600 text-slate-300 hover:text-white flex items-center justify-center transition-all"
                title="View Card"
              >
                <Eye size={14} />
              </button>
              <button
                onClick={() => handleDelete(contact.id)}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                  confirmDelete === contact.id
                    ? 'bg-red-600 text-white animate-pulse'
                    : 'bg-slate-700 hover:bg-red-900/60 text-slate-400 hover:text-red-400'
                }`}
                title={confirmDelete === contact.id ? 'Click again to confirm' : 'Delete Card'}
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
