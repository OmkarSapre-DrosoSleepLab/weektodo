// Turns the web version of the planner (src/planner.html) into a standalone
// page for the desktop app: full HTML document, bundled fonts, offline CSP,
// and desktop wording for where data is saved.
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
let html = fs.readFileSync(path.join(root, "src/planner.html"), "utf8");

function swap(from, to) {
  if (!html.includes(from)) throw new Error("Expected text not found: " + from.slice(0, 60));
  html = html.split(from).join(to);
}
// Fonts from the app bundle instead of Google Fonts
html = html.replace(/<link rel="preconnect"[^>]*>\n/, "");
html = html.replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/, '<link rel="stylesheet" href="fonts.css">');
// Wording: data lives on this Mac
swap('"Saved in this browser only"', '"Saved on this Mac"');
swap("changes are kept in this browser only.", "changes are kept on this Mac only.");
// CSV export without the claude.ai downloads capability: a normal download, which the app turns into a Save dialog
swap('try{ if(!downloads)throw 0; await downloads.save',
     'try{ if(!downloads){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\\ufeff"+csv],{type:"text/csv"}));a.download="wingcut-schedule-"+today()+".csv";document.body.append(a);a.click();a.remove();return;} await downloads.save');

const head = '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width,initial-scale=1">' +
  "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:\">" +
  "<style>:root{color-scheme:light}body{margin:0;font:14px system-ui,sans-serif}[hidden]{display:none!important}</style>" +
  "</head><body>\n";
fs.writeFileSync(path.join(root, "app/index.html"), head + html + "\n</body></html>\n");
console.log("app/index.html written");
