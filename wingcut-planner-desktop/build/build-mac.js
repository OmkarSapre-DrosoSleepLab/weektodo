// Builds macOS disk images (.dmg) for Apple Silicon (arm64) and Intel (x64).
// Runs on Linux or macOS. The .dmg is an ISO-format disk image (Rock Ridge,
// so the app's symlinks and permissions survive), which macOS mounts like any
// other .dmg. The app is not signed with an Apple Developer ID.
const { packager } = require("@electron/packager");
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const pkg = require(path.join(root, "package.json"));
const name = pkg.productName;
const dist = path.join(root, "dist");

(async () => {
  execFileSync("node", [path.join(__dirname, "make-index.js")], { stdio: "inherit" });
  fs.rmSync(dist, { recursive: true, force: true });
  fs.mkdirSync(dist, { recursive: true });

  for (const arch of ["arm64", "x64"]) {
    const [outDir] = await packager({
      dir: root,
      out: path.join(dist, "pkg"),
      name,
      platform: "darwin",
      arch,
      electronVersion: pkg.devDependencies.electron,
      icon: path.join(__dirname, "icon.icns"),
      appBundleId: "local.wingcut.sleepplanner",
      appCategoryType: "public.app-category.productivity",
      appVersion: pkg.version,
      appCopyright: "Wing-Cut Sleep Planner",
      ignore: [/^\/(build|src|dist)(\/|$)/, /^\/\.gitignore$/, /^\/README\.md$/],
      overwrite: true,
      prune: true,
      asar: true,
    });

    // Disk image contents: the app, a shortcut to Applications, and a short how-to.
    const stage = path.join(dist, "stage-" + arch);
    fs.mkdirSync(stage, { recursive: true });
    execFileSync("cp", ["-a", path.join(outDir, name + ".app"), stage]);
    fs.symlinkSync("/Applications", path.join(stage, "Applications"));
    fs.copyFileSync(path.join(__dirname, "READ ME FIRST.txt"), path.join(stage, "READ ME FIRST.txt"));

    const label = arch === "arm64" ? "AppleSilicon" : "Intel";
    const dmg = path.join(dist, `Wing-Cut-Sleep-Planner-${pkg.version}-${label}.dmg`);
    execFileSync("genisoimage", [
      "-quiet", "-V", "Wing-Cut Sleep Planner", "-D", "-R", "-no-pad",
      "-iso-level", "3", "-o", dmg, stage,
    ], { stdio: "inherit" });
    fs.rmSync(stage, { recursive: true, force: true });
    console.log("Built", path.relative(root, dmg));
  }
  fs.rmSync(path.join(dist, "pkg"), { recursive: true, force: true });
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
