"use strict";

const tabs = document.querySelectorAll("nav a");
const viewer = document.querySelector("iframe");
const openModel = document.querySelector("#open-model");

for (const tab of tabs) {
  tab.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    document.querySelector("nav a[aria-current]").removeAttribute("aria-current");
    tab.setAttribute("aria-current", "true");
    viewer.title = tab.textContent;
    openModel.href = tab.href;
  });
}
