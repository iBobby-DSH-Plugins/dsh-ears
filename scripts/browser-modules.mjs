// DSH 0.3.0-rc.1 browser modules include static exports and dynamic UI packages.
// The browser loader aliases the root and /client names for slots and primitives.
export const CLIENT_EXTERNALS = Object.freeze([
  'react', 'react/jsx-runtime', 'react-dom', 'react-dom/client',
  '@deepseek-ai/cordis', 'zod', '@deepseek-ai/dsh-client-store',
  '@deepseek-ai/dsh-client-ui-slots', '@deepseek-ai/dsh-client-ui-primitives'
])
