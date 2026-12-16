const username = document.getElementById("username");
const enabled = document.getElementById("enabled");
const boost = document.getElementById("boost");
const boostState = document.getElementById("boost-state");

function showBoost(on) {
  boost.setAttribute("aria-pressed", on);
  boostState.textContent = on ? "On" : "Off";
}

chrome.storage.local.get({ username: "", enabled: true, boost: false }).then((saved) => {
  username.value = saved.username;
  enabled.checked = saved.enabled;
  showBoost(saved.boost);
});

// Keep the popup in step if a keyboard shortcut is used while it is open.
chrome.storage.onChanged.addListener((changes) => {
  if (changes.enabled) enabled.checked = changes.enabled.newValue;
  if (changes.boost) showBoost(changes.boost.newValue);
});

username.addEventListener("input", () => chrome.storage.local.set({ username: username.value.trim() }));
enabled.addEventListener("change", () => chrome.storage.local.set({ enabled: enabled.checked }));
boost.addEventListener("click", () => chrome.storage.local.set({ boost: boost.getAttribute("aria-pressed") !== "true" }));
