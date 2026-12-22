/* config.js is optional and deliberately excluded from the source archive.
   The buyer copies config.example.js to config.js when connecting their own project.
   If it is absent, the local-only demo mode still starts without a broken script dependency. */
window.__ROTABOARD_CONFIG_READY = new Promise(resolve => {
  const configScript = document.createElement('script');
  configScript.src = './config.js';
  configScript.onload = () => resolve();
  configScript.onerror = () => {
    window.ROTABOARD_CONFIG = window.ROTABOARD_CONFIG || {};
    console.info('Rotaboard is running in local demo mode; add config.js to connect Supabase.');
    resolve();
  };
  document.head.appendChild(configScript);
});
