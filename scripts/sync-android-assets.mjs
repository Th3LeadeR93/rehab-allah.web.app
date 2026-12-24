import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const webRoot = path.resolve(__dirname, '..');
const distDir = path.join(webRoot, 'dist');

const androidRootDir = path.resolve(webRoot, '..', 'rehab-allah-apk-android');
const androidGradlePath = path.join(androidRootDir, 'app', 'build.gradle.kts');

const androidWebAssetsDir = path.join(
  androidRootDir,
  'app',
  'src',
  'main',
  'assets',
  'web'
);

const capacitorAssetsDir = path.join(
  webRoot,
  'android',
  'app',
  'src',
  'main',
  'assets',
  'public'
);

function verifyVersionParity() {
  const pkg = JSON.parse(fs.readFileSync(path.join(webRoot, 'package.json'), 'utf-8'));
  const rootVer = JSON.parse(fs.readFileSync(path.join(webRoot, 'version.json'), 'utf-8'));
  const publicVer = JSON.parse(fs.readFileSync(path.join(webRoot, 'public', 'version.json'), 'utf-8'));
  const viteConfig = fs.readFileSync(path.join(webRoot, 'vite.config.ts'), 'utf-8');
  const changelog = fs.readFileSync(path.join(webRoot, 'src', 'data', 'changelog.ts'), 'utf-8');

  const viteVersionMatch = viteConfig.match(/__APP_VERSION__:\s*JSON\.stringify\(["']([^"']+)["']\)/);
  const changelogVersionMatch = changelog.match(/version:\s*["']([^"']+)["']/);
  const changelogCodeMatch = changelog.match(/versionCode:\s*(\d+)/);

  const expectedVersion = pkg.version;
  const expectedCode = Number(rootVer.versionCode);

  const checks = [
    { label: 'package.json (version)', value: pkg.version, expected: expectedVersion },
    { label: 'version.json (versionName)', value: rootVer.versionName, expected: expectedVersion },
    { label: 'version.json (version)', value: rootVer.version, expected: expectedVersion },
    { label: 'public/version.json (versionName)', value: publicVer.versionName, expected: expectedVersion },
    { label: 'public/version.json (version)', value: publicVer.version, expected: expectedVersion },
    { label: 'public/version.json (versionCode)', value: Number(publicVer.versionCode), expected: expectedCode },
    { label: 'vite.config.ts (__APP_VERSION__)', value: viteVersionMatch?.[1], expected: expectedVersion },
    { label: 'src/data/changelog.ts (version)', value: changelogVersionMatch?.[1], expected: expectedVersion },
    { label: 'src/data/changelog.ts (versionCode)', value: Number(changelogCodeMatch?.[1]), expected: expectedCode },
  ];

  if (fs.existsSync(androidGradlePath)) {
    const gradle = fs.readFileSync(androidGradlePath, 'utf-8');
    const gradleVersionName = gradle.match(/versionName\s*=\s*["']([^"']+)["']/)?.[1];
    const gradleVersionCode = Number(gradle.match(/versionCode\s*=\s*(\d+)/)?.[1]);
    checks.push(
      { label: 'app/build.gradle.kts (versionName)', value: gradleVersionName, expected: expectedVersion },
      { label: 'app/build.gradle.kts (versionCode)', value: gradleVersionCode, expected: expectedCode }
    );
  }

  const mismatches = checks.filter((c) => c.value !== c.expected);
  if (mismatches.length > 0) {
    console.error('[StrictAssetPipeline] ✗ Version parity mismatch detected:');
    for (const m of mismatches) {
      console.error(`  - ${m.label}: found "${m.value}", expected "${m.expected}"`);
    }
    process.exit(1);
  }

  console.log(
    `[StrictAssetPipeline] ✓ Version parity verified across ${checks.length} checks: v${expectedVersion} (versionCode=${expectedCode})`
  );
}

function copyDirectoryRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });
  let count = 0;
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      count += copyDirectoryRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
      count++;
    }
  }
  return count;
}

function syncTarget(targetDir, label) {
  const parentDir = path.dirname(targetDir);
  if (!fs.existsSync(parentDir)) {
    console.log(`[StrictAssetPipeline] Skipping ${label} (parent directory not found: ${parentDir})`);
    return;
  }

  // Clean existing directory to prevent stale JS/CSS hashed bundles
  if (fs.existsSync(targetDir)) {
    fs.rmSync(targetDir, { recursive: true, force: true });
  }
  fs.mkdirSync(targetDir, { recursive: true });

  const copiedCount = copyDirectoryRecursive(distDir, targetDir);

  // Verify index.html and referenced /assets/* bundles exist
  const indexHtmlPath = path.join(targetDir, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error(`[StrictAssetPipeline] Verification failed: index.html missing in ${targetDir}`);
  }

  const html = fs.readFileSync(indexHtmlPath, 'utf-8');
  const assetRefs = [...html.matchAll(/(?:src|href)=["']\/?assets\/([^"']+)["']/g)].map((m) => m[1]);

  for (const ref of assetRefs) {
    const assetFile = path.join(targetDir, 'assets', ref);
    if (!fs.existsSync(assetFile)) {
      throw new Error(
        `[StrictAssetPipeline] Verification failed: referenced asset "assets/${ref}" does not exist in ${targetDir}`
      );
    }
  }

  console.log(
    `[StrictAssetPipeline] ✓ Synced ${copiedCount} files to ${label} (${targetDir}) | Verified ${assetRefs.length} referenced bundles: ${assetRefs.join(', ')}`
  );
}

function main() {
  const verifyOnly = process.argv.includes('--verify-only');
  verifyVersionParity();

  if (verifyOnly) {
    return;
  }

  if (!fs.existsSync(distDir) || !fs.existsSync(path.join(distDir, 'index.html'))) {
    console.error(`[StrictAssetPipeline] Error: dist/index.html not found at ${distDir}. Run "vite build" first.`);
    process.exit(1);
  }

  syncTarget(androidWebAssetsDir, 'Android Native APK (app/src/main/assets/web)');
  if (fs.existsSync(path.join(webRoot, 'android'))) {
    syncTarget(capacitorAssetsDir, 'Capacitor Android (android/app/src/main/assets/public)');
  }
}

main();
