/* Load the project-specific Supabase configuration before app.js initializes. */
window.__ROTABOARD_CONFIG_READY = new Promise(resolve => {
  const configScript = document.createElement('script');
  configScript.src = './rotaboard-config.js';
  configScript.onload = () => resolve();
  configScript.onerror = () => {
    window.ROTABOARD_CONFIG = window.ROTABOARD_CONFIG || {};
    console.info('Rotaboard is running in local demo mode; add rotaboard-config.js to connect Supabase.');
    resolve();
  };
  document.head.appendChild(configScript);
});
