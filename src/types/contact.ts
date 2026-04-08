export interface Contact {
  id: string;
  fullName: string;
  jobTitle: string;
  company: string;
  phone: string;
  email: string;
  linkedIn: string;
  website: string;
  location: string;
  bio: string;
  avatarColor: string;
  createdAt: string;
  updatedAt: string;
}

export type ContactFormData = Omit<Contact, 'id' | 'createdAt' | 'updatedAt'>;

export interface ValidationErrors {
  fullName?: string;
  phone?: string;
  email?: string;
  linkedIn?: string;
  website?: string;
}
