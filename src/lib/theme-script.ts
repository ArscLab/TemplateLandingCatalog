/* Script anti-FOUC: corre de forma bloqueante en <head> ANTES del primer paint.
   Fija data-theme en <html> desde localStorage o la preferencia del SO, cayendo
   a "dark" ante cualquier error. String estático (sin input de usuario) → seguro
   inyectar con dangerouslySetInnerHTML. */
export const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(!t){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`;
