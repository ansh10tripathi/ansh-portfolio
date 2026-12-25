// Server configuration. Only the mode name may cross into the chat widget.
export function anxoMode() {
  const env = process.env;
  if (!env.VERCEL && env.ANXO_LOCAL === '1' && env.ANXO_SYSTEM_PROMPT?.trim()) return 'local';
  if (env.VERCEL && env.ANXO_GATEWAY_MODEL?.trim()) return 'gateway';
  if (env.CHAT_API_URL?.startsWith('https://') && env.CHAT_API_KEY && env.CHAT_MODEL) return 'hosted';
  return 'search';
}
