// Package only files that need manual server upload (no CDN static assets)
const fs = require('node:fs');
const path = require('node:path');
const { execSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');

// Check if dist exists
if (!fs.existsSync(dist)) {
  throw new Error('Run npm run build first.');
}

// Generate timestamp-based folder name
const now = new Date();
const timestamp = now.toISOString().split('T')[0].replace(/-/g, '');
const version = `aurora-server-${timestamp}`;
const output = path.join(root, 'build', version);

// Clean output directory
if (fs.existsSync(output)) {
  fs.rmSync(output, { recursive: true, force: true });
}
fs.mkdirSync(output, { recursive: true });

// Files to include (non-CDN assets that must be on the server)
// Note: telemetry-login.html uses package:telemetry for standalone deployment
const includePatterns = [
  'index.html',
  '*.php',
  '*.xml',
  'robots.txt',
  '.htaccess',
  'web.config',
];

// Copy matching files from dist
let copiedCount = 0;
for (const pattern of includePatterns) {
  const files = fs.readdirSync(dist).filter((name) => {
    if (pattern.includes('*')) {
      const regex = new RegExp('^' + pattern.replace('*', '.*') + '$');
      return regex.test(name);
    }
    return name === pattern;
  });

  for (const file of files) {
    const srcPath = path.join(dist, file);
    const destPath = path.join(output, file);

    if (fs.statSync(srcPath).isFile()) {
      fs.copyFileSync(srcPath, destPath);
      copiedCount++;
      console.log(`  ✓ ${file}`);
    }
  }
}

if (copiedCount === 0) {
  throw new Error('No files matched the inclusion patterns.');
}

// Create a README to explain the package contents
const readme = `# Aurora Racing Server Package
Generated: ${now.toISOString()}

## Contents
This package contains only files that need manual server upload.
Static assets (JS, CSS, images, fonts) are already on CDN and excluded.

Files included:
${fs.readdirSync(output).map(f => `- ${f}`).join('\n')}

## Deployment
1. Upload these files to your web server root
2. Ensure CDN URLs in HTML are accessible
3. Verify the site loads correctly

## CDN Base URL
https://cdn.aurora-racing.com

Note: This package assumes all /assets/, /images/, /fonts/, /files/
references in HTML point to CDN. If you need local copies, use the
full dist/ directory instead.
`;

fs.writeFileSync(path.join(output, 'README.md'), readme);

// Create zip archive
const archiveName = `${version}.zip`;
const archivePath = path.join(root, 'build', archiveName);

console.log(`\nCreating archive: ${archiveName}`);
try {
  // Use 7z if available (better compression), otherwise use PowerShell
  try {
    execSync(`7z a -tzip "${archivePath}" "${output}/*"`, {
      cwd: root,
      stdio: 'ignore'
    });
  } catch {
    // Fallback to PowerShell Compress-Archive
    const psCmd = `Compress-Archive -Path "${output}\\*" -DestinationPath "${archivePath}" -Force`;
    execSync(`powershell -Command "${psCmd}"`, { cwd: root, stdio: 'ignore' });
  }

  const stats = fs.statSync(archivePath);
  const sizeKB = (stats.size / 1024).toFixed(2);

  console.log(`\n✓ Server package ready:`);
  console.log(`  Folder: build/${version}/`);
  console.log(`  Archive: build/${archiveName} (${sizeKB} KB)`);
  console.log(`  Files: ${copiedCount} (HTML and server configs only)`);
  console.log(`\nNote: Static assets (JS/CSS/images) are on CDN and not included.`);

} catch (error) {
  console.error('Archive creation failed:', error.message);
  console.log(`\n✓ Server files ready in: build/${version}/`);
  console.log(`  Files: ${copiedCount}`);
  console.log(`\nNote: Could not create zip archive. Files are available in the folder.`);
}
