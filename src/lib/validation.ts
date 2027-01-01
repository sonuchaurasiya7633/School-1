export const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
export const NAME_REGEX = /^[a-zA-Z][a-zA-Z\s.'-]{1,79}$/;
export const INDIAN_PHONE_REGEX = /^(\+91|91|0)?[6-9]\d{9}$/;
export const SECTION_REGEX = /^[A-Z]{1,2}$/;
export const ROLL_REGEX = /^[a-zA-Z0-9-]{1,20}$/;

export function cleanPhoneInput(phone: string): string {
  return phone.replace(/[\s\-()]/g, '').trim();
}

export function validateEmail(email: string): string | null {
  const trimmed = (email || '').trim().toLowerCase();
  if (!trimmed) return 'Email address is required.';
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address (e.g. name@gmail.com or name@school.edu.in).';
  }
  return null;
}

export function validateName(name: string, label = 'Full name'): string | null {
  const trimmed = (name || '').trim();
  if (!trimmed) return `${label} is required.`;
  if (trimmed.length < 2) return `${label} must be at least 2 characters.`;
  if (!NAME_REGEX.test(trimmed)) {
    return `${label} should contain only letters, spaces, dots, or hyphens.`;
  }
  return null;
}

export function validatePhone(phone: string, required = false, label = 'Phone number'): string | null {
  const raw = (phone || '').trim();
  if (!raw) {
    return required ? `${label} is required.` : null;
  }
  const compact = cleanPhoneInput(raw);
  if (!INDIAN_PHONE_REGEX.test(compact)) {
    return `Please enter a valid 10-digit ${label.toLowerCase()} (e.g. 9876543210 or +91 9876543210).`;
  }
  return null;
}

export function validatePassword(
  password: string,
  required = true,
  label = 'Password'
): string | null {
  const raw = password || '';
  if (!raw.trim()) {
    return required ? `${label} is required.` : null;
  }
  if (raw !== raw.trim()) {
    return `${label} cannot start or end with spaces.`;
  }
  if (raw.length < 6) {
    return `${label} must be at least 6 characters long.`;
  }
  if (raw.length > 64) {
    return `${label} cannot exceed 64 characters.`;
  }
  return null;
}

export function validateSection(section: string): string | null {
  const clean = (section || '').trim().toUpperCase();
  if (!clean) return 'Section is required.';
  if (!SECTION_REGEX.test(clean)) {
    return 'Section must be 1–2 letters (e.g. A, B, C).';
  }
  return null;
}

export function validateRollNumber(roll: string): string | null {
  const clean = (roll || '').trim();
  if (!clean) return 'Roll number is required.';
  if (!ROLL_REGEX.test(clean)) {
    return 'Roll number must contain only letters, numbers, or hyphens.';
  }
  return null;
}

export function generateStrongPassword(prefix = 'SPS'): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `${prefix}@${suffix}`;
}
