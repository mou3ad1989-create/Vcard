import { ContactFormData, ValidationErrors } from '../types/contact';

export function validateContact(data: Partial<ContactFormData>): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!data.fullName?.trim()) {
    errors.fullName = 'Full name is required.';
  } else if (data.fullName.trim().length < 2) {
    errors.fullName = 'Name must be at least 2 characters.';
  }

  if (data.phone && !/^[+\d\s\-().]{7,20}$/.test(data.phone)) {
    errors.phone = 'Enter a valid phone number (e.g. +1 555 000 1234).';
  }

  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (
    data.linkedIn &&
    !/^(https?:\/\/)?(www\.)?linkedin\.com\/in\/[\w-]+\/?$|^[\w-]+$/.test(data.linkedIn)
  ) {
    errors.linkedIn = 'Enter a LinkedIn profile URL or just your username.';
  }

  if (
    data.website &&
    !/^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w-./?%&=]*)?$/.test(data.website)
  ) {
    errors.website = 'Enter a valid website URL.';
  }

  return errors;
}

export function hasErrors(errors: ValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}
