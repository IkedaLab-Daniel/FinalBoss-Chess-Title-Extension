const SETTING_FOR = { "toggle-badge": "enabled", "toggle-boost": "boost" };
const DEFAULTS = { enabled: true, boost: false };

chrome.commands.onCommand.addListener(async (command) => {
  const key = SETTING_FOR[command];
  if (!key) return;
  const saved = await chrome.storage.local.get(DEFAULTS);
  await chrome.storage.local.set({ [key]: !saved[key] });
});
