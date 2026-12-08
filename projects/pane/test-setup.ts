// The library is always used together with its stylesheet (README, “Installation”). Components bring no CSS of their
// own (CSP style-src 'self', ADR 0013), so the tests load components.css into the page, as an app does with the
// `styles` of angular.json. jsdom computes the cascade, so a spec can ask getComputedStyle what the rules do.
// process.getBuiltinModule keeps node:fs out of the test bundle, which is built for the browser. The path is
// relative to the workspace root, where `ng test` runs.
declare const process: {
  getBuiltinModule(id: 'node:fs'): { readFileSync(path: string, encoding: 'utf8'): string };
};
const fs = process.getBuiltinModule('node:fs');
const style = document.createElement('style');
style.textContent = fs.readFileSync('projects/pane/styles/components.css', 'utf8');
document.head.append(style);
