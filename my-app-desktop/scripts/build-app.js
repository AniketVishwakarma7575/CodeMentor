const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const desktopDirectory = path.resolve(__dirname, "..");
const projectDirectory = path.resolve(desktopDirectory, "..");
const nextCli = path.join(projectDirectory, "node_modules", "next", "dist", "bin", "next");
const outputDirectory = path.join(desktopDirectory, "app");
const nextOutputDirectory = path.join(projectDirectory, ".next");

// Build with the root Next.js installation used by the app's imports, and pin
// the desktop runtime to that same version. Running the desktop copy here
// loads two independent Next.js module trees and breaks request async storage
// during prerendering.
// Also remove stale output first so a build cannot mix artifacts from a prior
// Next.js version after switching the desktop runtime.
fs.rmSync(nextOutputDirectory, { recursive: true, force: true });

const build = spawnSync(process.execPath, [nextCli, "build"], {
  cwd: projectDirectory,
  stdio: "inherit",
  env: {
    ...process.env,
    NEXT_PUBLIC_USE_FIXTURES: "true",
    NEXT_PUBLIC_DESKTOP_DEMO: "true",
  },
});

if (build.error) throw build.error;
if (build.status !== 0) process.exit(build.status ?? 1);

if (!fs.existsSync(path.join(nextOutputDirectory, "BUILD_ID"))) {
  throw new Error(`Next.js production output not found at ${nextOutputDirectory}`);
}

fs.rmSync(outputDirectory, { recursive: true, force: true });
fs.mkdirSync(outputDirectory, { recursive: true });
fs.cpSync(nextOutputDirectory, path.join(outputDirectory, ".next"), {
  recursive: true,
  filter: (source) => {
    const relative = path.relative(nextOutputDirectory, source);
    const firstSegment = relative.split(path.sep)[0];
    return (
      firstSegment !== "cache" &&
      firstSegment !== "dev" &&
      firstSegment !== "node_modules"
    );
  },
});

const publicDirectory = path.join(projectDirectory, "public");
if (fs.existsSync(publicDirectory)) {
  fs.cpSync(publicDirectory, path.join(outputDirectory, "public"), {
    recursive: true,
  });
}

fs.copyFileSync(
  path.join(projectDirectory, "next.config.ts"),
  path.join(outputDirectory, "next.config.ts"),
);

console.log(`Packaged Next.js production output in ${outputDirectory}`);
