const defaults = {
  language: "sk",
  descriptions: true,
  categories: Object.fromEntries(
    globalThis.arduinoSuggestionCategories.map(category => [category.id, true])
  ),
  customSuggestions: []
};

const categoryLabels = globalThis.arduinoSuggestionCategories;
const status = document.getElementById("status");
const categories = document.getElementById("categories");
const customSuggestions = document.getElementById("customSuggestions");
const importFile = document.getElementById("importFile");

function showStatus(message, isError) {
  status.textContent = message;
  status.style.color = isError ? "#b3261e" : "#188038";
}

function renderCategories(values) {
  categories.replaceChildren();
  for (const { id, label: title } of categoryLabels) {
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.name = id;
    checkbox.checked = values[id] !== false;
    label.append(checkbox, ` ${title}`);
    categories.append(label);
  }
}

async function load() {
  const { settings: saved } = await chrome.storage.local.get("settings");
  const settings = { ...defaults, ...(saved || {}) };
  settings.categories = { ...defaults.categories, ...(saved && saved.categories) };
  settings.customSuggestions = Array.isArray(settings.customSuggestions) ? settings.customSuggestions : [];
  document.getElementById("language").value = settings.language;
  document.getElementById("descriptions").checked = settings.descriptions;
  renderCategories(settings.categories);
  customSuggestions.value = JSON.stringify(settings.customSuggestions, null, 2);
}

function validateTemplates(input) {
  const parsed = JSON.parse(input);
  if (!Array.isArray(parsed)) throw new Error("JSON musí obsahovať zoznam šablón.");
  for (const [index, item] of parsed.entries()) {
    if (!item || typeof item.name !== "string" || !item.name.trim() ||
      typeof item.snippet !== "string" || !item.snippet.trim()) {
      throw new Error(`Šablóna ${index + 1} musí mať textové polia name a snippet.`);
    }
    if (item.description !== undefined && (typeof item.description !== "object" || item.description === null)) {
      throw new Error(`description v šablóne ${index + 1} musí byť objekt s prekladmi.`);
    }
    item.category = "custom";
  }
  return parsed;
}

document.getElementById("save").addEventListener("click", async () => {
  try {
    const savedTemplates = validateTemplates(customSuggestions.value);
    const selectedCategories = {};
    for (const checkbox of categories.querySelectorAll('input[type="checkbox"]')) {
      selectedCategories[checkbox.name] = checkbox.checked;
    }
    await chrome.storage.local.set({
      settings: {
        language: document.getElementById("language").value,
        descriptions: document.getElementById("descriptions").checked,
        categories: selectedCategories,
        customSuggestions: savedTemplates
      }
    });
    customSuggestions.value = JSON.stringify(savedTemplates, null, 2);
    showStatus("Nastavenia boli uložené.", false);
  } catch (error) {
    showStatus(`Nastavenia sa nepodarilo uložiť: ${error.message}`, true);
  }
});

document.getElementById("import").addEventListener("click", () => importFile.click());
importFile.addEventListener("change", async () => {
  const file = importFile.files && importFile.files[0];
  if (!file) return;
  try {
    customSuggestions.value = JSON.stringify(validateTemplates(await file.text()), null, 2);
    showStatus("JSON bol načítaný. Ulož ho tlačidlom nižšie.", false);
  } catch (error) {
    showStatus(`Import zlyhal: ${error.message}`, true);
  } finally {
    importFile.value = "";
  }
});

document.getElementById("export").addEventListener("click", () => {
  try {
    const templates = validateTemplates(customSuggestions.value);
    const blob = new Blob([JSON.stringify(templates, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "arduino-assist-templates.json";
    link.click();
    URL.revokeObjectURL(url);
    showStatus("JSON bol exportovaný.", false);
  } catch (error) {
    showStatus(`Export zlyhal: ${error.message}`, true);
  }
});

load().catch(error => showStatus(`Nastavenia sa nepodarilo načítať: ${error.message}`, true));
