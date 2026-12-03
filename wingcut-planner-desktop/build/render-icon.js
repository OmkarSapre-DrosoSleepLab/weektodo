const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1024, height: 1024 } });
  await p.goto("file://" + __dirname + "/icon.svg");
  await p.screenshot({ path: __dirname + "/icon-1024.png", omitBackground: true });
  await b.close();
})();
