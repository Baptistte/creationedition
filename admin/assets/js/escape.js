// Échappe toute donnée insérée par innerHTML : nom, message, etc. viennent du formulaire public.
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
