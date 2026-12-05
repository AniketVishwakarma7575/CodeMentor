# CodeMentor Desktop

CodeMentor Desktop wraps the Next.js app in Electron. The current Windows
installer is a **demo build**: it skips the sign-in screen and loads sample
reviews from `src/data/`.

## Install on Windows

1. Open `release/CodeMentor Setup 1.0.0.exe`.
2. Follow the setup wizard and choose an install folder if you want a custom
   location.
3. Leave the desktop and Start menu shortcut options selected if you want
   shortcuts.
4. Launch **CodeMentor** from the desktop shortcut, Start menu, or install
   folder.

If an older CodeMentor build is installed, uninstall it before installing the
updated build. The installer is not code-signed, so Windows may warn that the
publisher is unknown.

## Use the demo

The app opens directly to the review workspace. Look for the **DEMO** label in
the top bar. No account, user ID, password, or running backend is needed.

The content is sample data for exploring the interface. This demo does not
connect to your CodeMentor account, inspect local repositories, or submit code
for analysis. Login and account screens are not needed for this build.

## Build the Windows installer

Requirements:

- Windows x64
- Node.js and npm
- Internet access during the first production build so Next.js can fetch the
  bundled Google Fonts

From the repository root, install the web app dependencies:

```powershell
npm install
```

Then install the Electron app dependencies and build the installer:

```powershell
cd my-app-desktop
npm install
npm run dist
```

The installer is created at:

```text
my-app-desktop/release/CodeMentor Setup 1.0.0.exe
```

`npm run dist` builds the Next.js app in demo mode, copies the production
output into `my-app-desktop/app/`, and packages it with Electron. Keep the root
and desktop Next.js versions aligned; the build script uses the root Next.js
installation and the desktop package pins its runtime to the same version.

To build the app and launch it locally without creating an installer:

```powershell
npm run build:app
npm start
```

Run those commands from `my-app-desktop` after installing dependencies in both
the repository root and `my-app-desktop`.

## Project files

- `main.js` starts the local Next.js server and opens the Electron window.
- `scripts/build-app.js` builds and packages the Next.js production output in
  desktop demo mode.
- `release/` contains the unpacked Windows app and the generated installer.

