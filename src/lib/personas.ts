import { DEMO_PASSWORD } from '@/lib/constants';

export const PERSONA_USERNAMES = [
  'standard_user',
  'locked_out_user',
  'problem_user',
  'performance_glitch_user',
  'admin_user',
] as const;

export type Persona = (typeof PERSONA_USERNAMES)[number];

export type PersonaProfile = {
  username: Persona;
  label: string;
  summary: string;
  password: string;
  displayName: string;
};

export const PERSONAS: PersonaProfile[] = [
  {
    username: 'standard_user',
    label: 'Standard user',
    summary: 'Normal storefront behavior.',
    password: DEMO_PASSWORD,
    displayName: 'Standard User',
  },
  {
    username: 'locked_out_user',
    label: 'Locked out user',
    summary: 'Login is rejected with an error banner.',
    password: DEMO_PASSWORD,
    displayName: 'Locked Out User',
  },
  {
    username: 'problem_user',
    label: 'Problem user',
    summary: 'Broken images and misaligned product cards.',
    password: DEMO_PASSWORD,
    displayName: 'Problem User',
  },
  {
    username: 'performance_glitch_user',
    label: 'Performance glitch user',
    summary: 'Adds a 3 second delay to API calls and page loads.',
    password: DEMO_PASSWORD,
    displayName: 'Performance Glitch User',
  },
  {
    username: 'admin_user',
    label: 'Admin user',
    summary: 'Opens the Admin page and can increase or reduce stock.',
    password: DEMO_PASSWORD,
    displayName: 'Admin User',
  },
];

export function isPersona(value: string): value is Persona {
  return (PERSONA_USERNAMES as readonly string[]).includes(value);
}

export function tokenFor(username: Persona): string {
  return `ta_${username}`;
}

export function personaFromToken(token: string): Persona | null {
  if (!token.startsWith('ta_')) return null;
  const username = token.slice(3);
  if (!isPersona(username) || username === 'locked_out_user') return null;
  return username;
}

export function profileFor(username: string): PersonaProfile | undefined {
  return PERSONAS.find((persona) => persona.username === username);
}
