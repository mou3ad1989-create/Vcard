import React, { useState, useEffect } from 'react';
import {
  User, Briefcase, Building2, Phone, Mail,
  Globe, MapPin, Palette, Save, RefreshCw
} from 'lucide-react';
import { ContactFormData, ValidationErrors } from '../types/contact';
import { Input } from './ui/Input';
import { TextArea } from './ui/TextArea';
import { Button } from './ui/Button';
import { validateContact, hasErrors } from '../utils/validation';

const AVATAR_COLORS = [
  { label: 'Indigo', value: 'from-indigo-500 to-violet-600' },
  { label: 'Rose', value: 'from-rose-500 to-pink-600' },
  { label: 'Emerald', value: 'from-emerald-500 to-teal-600' },
  { label: 'Amber', value: 'from-amber-500 to-orange-600' },
  { label: 'Sky', value: 'from-sky-500 to-blue-600' },
  { label: 'Purple', value: 'from-purple-500 to-fuchsia-600' },
];

const defaultFormData: ContactFormData = {
  fullName: '',
  jobTitle: '',
  company: '',
  phone: '',
  email: '',
  linkedIn: '',
  website: '',
  location: '',
  bio: '',
  avatarColor: AVATAR_COLORS[0].value,
};

interface ContactFormProps {
  initialData?: Partial<ContactFormData>;
  onSave: (data: ContactFormData) => void;
  saving?: boolean;
}

export const ContactForm: React.FC<ContactFormProps> = ({
  initialData,
  onSave,
  saving = false,
}) => {
  const [formData, setFormData] = useState<ContactFormData>({
    ...defaultFormData,
    ...initialData,
  });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [touched, setTouched] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (initialData) {
      setFormData({ ...defaultFormData, ...initialData });
    }
  }, [initialData]);

  const update = (field: keyof ContactFormData, value: string) => {
    const updated = { ...formData, [field]: value };
    setFormData(updated);
    if (touched.has(field)) {
      setErrors(validateContact(updated));
    }
  };

  const handleBlur = (field: keyof ContactFormData) => {
    const newTouched = new Set(touched).add(field);
    setTouched(newTouched);
    setErrors(validateContact(formData));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const allTouched = new Set(Object.keys(formData));
    setTouched(allTouched);
    const validationErrors = validateContact(formData);
    setErrors(validationErrors);
    if (!hasErrors(validationErrors)) {
      onSave(formData);
    }
  };

  const handleReset = () => {
    setFormData(defaultFormData);
    setErrors({});
    setTouched(new Set());
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Section: Identity */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="h-px flex-1 bg-slate-700" />
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest px-2">
            Identity
          </span>
          <div className="h-px flex-1 bg-slate-700" />
        </div>
        <div className="space-y-4">
          <Input
            label="Full Name"
            icon={User}
            required
            placeholder="Jane Doe"
            value={formData.fullName}
            onChange={(e) => update('fullName', e.target.value)}
            onBlur={() => handleBlur('fullName')}
            error={errors.fullName}
          />
          <Input
            label="Job Title"
            icon={Briefcase}
            placeholder="Senior Product Designer"
            value={formData.jobTitle}
            onChange={(e) => update('jobTitle', e.target.value)}
            onBlur={() => handleBlur('jobTitle')}
          />
          <Input
            label="Company / Organization"
            icon={Building2}
            placeholder="Acme Corp"
            value={formData.company}
            onChange={(e) => update('company', e.target.value)}
            onBlur={() => handleBlur('company')}
          />
        </div>
      </div>

      {/* Section: Contact */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="h-px flex-1 bg-slate-700" />
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest px-2">
            Contact
          </span>
          <div className="h-px flex-1 bg-slate-700" />
        </div>
        <div className="space-y-4">
          <Input
            label="Phone Number"
            icon={Phone}
            type="tel"
            placeholder="+1 555 000 1234"
            value={formData.phone}
            onChange={(e) => update('phone', e.target.value)}
            onBlur={() => handleBlur('phone')}
            error={errors.phone}
            hint="Include country code for international use"
          />
          <Input
            label="Email Address"
            icon={Mail}
            type="email"
            placeholder="jane@example.com"
            value={formData.email}
            onChange={(e) => update('email', e.target.value)}
            onBlur={() => handleBlur('email')}
            error={errors.email}
          />
        </div>
      </div>

      {/* Section: Online Presence */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="h-px flex-1 bg-slate-700" />
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest px-2">
            Online
          </span>
          <div className="h-px flex-1 bg-slate-700" />
        </div>
        <div className="space-y-4">
          <Input
            label="LinkedIn"
            icon={Globe}
            placeholder="linkedin.com/in/janedoe or janedoe"
            value={formData.linkedIn}
            onChange={(e) => update('linkedIn', e.target.value)}
            onBlur={() => handleBlur('linkedIn')}
            error={errors.linkedIn}
            hint="Full URL or just your username"
          />
          <Input
            label="Website"
            icon={Globe}
            type="url"
            placeholder="https://janedoe.com"
            value={formData.website}
            onChange={(e) => update('website', e.target.value)}
            onBlur={() => handleBlur('website')}
            error={errors.website}
          />
        </div>
      </div>

      {/* Section: Extra Details */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="h-px flex-1 bg-slate-700" />
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest px-2">
            Details
          </span>
          <div className="h-px flex-1 bg-slate-700" />
        </div>
        <div className="space-y-4">
          <Input
            label="Location"
            icon={MapPin}
            placeholder="San Francisco, CA"
            value={formData.location}
            onChange={(e) => update('location', e.target.value)}
            onBlur={() => handleBlur('location')}
          />
          <TextArea
            label="Bio / Note"
            placeholder="A short note about yourself or your services..."
            value={formData.bio}
            onChange={(e) => update('bio', e.target.value)}
            hint="This will appear in the Notes field of the saved contact."
          />
        </div>
      </div>

      {/* Section: Card Color */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="h-px flex-1 bg-slate-700" />
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest px-2 flex items-center gap-1">
            <Palette size={12} /> Card Color
          </span>
          <div className="h-px flex-1 bg-slate-700" />
        </div>
        <div className="flex flex-wrap gap-2">
          {AVATAR_COLORS.map((color) => (
            <button
              key={color.value}
              type="button"
              onClick={() => update('avatarColor', color.value)}
              className={`
                w-9 h-9 rounded-full bg-gradient-to-br ${color.value}
                transition-all duration-200 cursor-pointer
                ${
                  formData.avatarColor === color.value
                    ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-900 scale-110'
                    : 'opacity-60 hover:opacity-100 hover:scale-105'
                }
              `}
              title={color.label}
            />
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <Button
          type="submit"
          variant="primary"
          icon={Save}
          loading={saving}
          fullWidth
          size="lg"
        >
          Save & Generate QR
        </Button>
        <Button
          type="button"
          variant="ghost"
          icon={RefreshCw}
          onClick={handleReset}
          size="lg"
        >
          Reset
        </Button>
      </div>
    </form>
  );
};
