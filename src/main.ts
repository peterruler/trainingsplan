import { APP_TITEL } from "./titel";

const app = document.querySelector<HTMLElement>("#app");
if (!app) {
  throw new Error("Element #app fehlt in index.html");
}

const ueberschrift = document.createElement("h1");
ueberschrift.textContent = APP_TITEL;
app.append(ueberschrift);
