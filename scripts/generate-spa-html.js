import fs from "fs";
import path from "path";

const publicDir = path.resolve(".output/public");
const assetsDir = path.join(publicDir, "assets");

if (!fs.existsSync(assetsDir)) {
  console.error("Assets directory not found:", assetsDir);
  process.exit(1);
}

const files = fs.readdirSync(assetsDir);
const jsFile = files.find((f) => f.startsWith("index-") && f.endsWith(".js"));
const cssFile =
  files.find((f) => f.includes("styles-") && f.endsWith(".css")) ||
  files.find((f) => f.endsWith(".css"));

if (!jsFile) {
  console.error("Main JS bundle not found in assets");
  process.exit(1);
}

const htmlContent = `<!DOCTYPE html>
<html lang="en" suppressHydrationWarning>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Md. Rezaul Karim Siam — Robotics & Flutter Developer</title>
    <meta name="description" content="Portfolio of Md. Rezaul Karim Siam, exploring robotics, Flutter development, and hardware and software automation." />
    ${cssFile ? `<link rel="stylesheet" href="./assets/${cssFile}" />` : ""}
  </head>
  <body suppressHydrationWarning>
    <div id="app"></div>
    <script type="module" src="./assets/${jsFile}"></script>
  </body>
</html>
`;

fs.writeFileSync(path.join(publicDir, "index.html"), htmlContent);
fs.writeFileSync(path.join(publicDir, "404.html"), htmlContent);
console.log(
  "Successfully generated index.html and 404.html in .output/public with JS:",
  jsFile,
  "and CSS:",
  cssFile,
);
