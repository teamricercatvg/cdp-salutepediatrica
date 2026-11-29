export const messages = {
  it: { signIn: 'Accedi', email: 'Indirizzo email', language: 'Lingua' },
  en: { signIn: 'Sign in', email: 'Email address', language: 'Language' },
  es: { signIn: 'Iniciar sesión', email: 'Correo electrónico', language: 'Idioma' },
};

export function resolveLanguage(preference, acceptLanguage = '') {
  if (Object.hasOwn(messages, preference)) return preference;
  const candidates = acceptLanguage.split(',').map(entry => {
    const [tag, quality] = entry.trim().toLowerCase().split(/\s*;\s*q=/);
    return { language: tag.split('-')[0], weight: quality === undefined ? 1 : Number(quality) };
  });
  return candidates.filter(({ language, weight }) =>
    Object.hasOwn(messages, language) && weight > 0 && weight <= 1
  ).sort((a, b) => b.weight - a.weight)[0]?.language ?? 'it';
}
