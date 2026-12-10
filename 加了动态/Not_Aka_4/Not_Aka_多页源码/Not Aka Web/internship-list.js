(() => {
  "use strict";

  const form = document.getElementById("internship-filters");
  if (!form) return;

  const fields = Array.from(form.querySelectorAll("select"));
  const cards = Array.from(document.querySelectorAll("[data-internship-course]"));
  const countLabel = document.getElementById("internship-count");
  const empty = document.getElementById("internship-empty");

  function render() {
    let count = 0;
    for (const card of cards) {
      const matches = fields.every(field => !field.value || field.value === card.dataset[field.name]);
      card.hidden = !matches;
      if (matches) count += 1;
    }
    countLabel.textContent = `${count}件のコース`;
    empty.hidden = count > 0;
  }

  function restoreFilters() {
    const params = new URLSearchParams(location.search);
    for (const field of fields) {
      const value = params.get(field.name);
      const valid = Array.from(field.options).some(option => option.value === value);
      field.value = valid ? value : "";
    }
    render();
  }

  function applyFilters() {
    const url = new URL(location.href);
    for (const field of fields) {
      if (field.value) url.searchParams.set(field.name, field.value);
      else url.searchParams.delete(field.name);
    }
    try { history.replaceState(history.state, "", url); } catch {}
    render();
  }

  form.addEventListener("submit", event => event.preventDefault());
  form.addEventListener("change", applyFilters);
  form.addEventListener("reset", event => {
    event.preventDefault();
    for (const field of fields) field.value = "";
    applyFilters();
  });
  window.addEventListener("pageshow", restoreFilters);
  restoreFilters();
  form.hidden = false;
})();
