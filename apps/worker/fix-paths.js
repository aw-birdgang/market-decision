#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

function fixPaths(baseDir, currentDir = baseDir) {
  const files = fs.readdirSync(currentDir);

  for (const file of files) {
    const filePath = path.join(currentDir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      fixPaths(baseDir, filePath);
    } else if (file.endsWith('.js')) {
      let content = fs.readFileSync(filePath, 'utf8');
      const originalContent = content;

      // Calculate relative path from this file to baseDir/infrastructure
      const infrastructurePath = path.join(baseDir, 'infrastructure');
      const relativePath = path.relative(path.dirname(filePath), infrastructurePath);
      const normalizedPath = relativePath.split(path.sep).join('/');
      
      // Replace @infrastructure/ with the correct relative path
      content = content.replace(
        /require\(['"]@infrastructure\/([^'"]+)['"]\)/g,
        (match, p1) => {
          // Ensure path starts with ./ or ../
          const relativeImport = normalizedPath === '' 
            ? `./infrastructure/${p1}` 
            : normalizedPath.startsWith('.') 
              ? `${normalizedPath}/${p1}`
              : `./${normalizedPath}/${p1}`;
          return `require('${relativeImport}')`;
        }
      );

      if (content !== originalContent) {
        fs.writeFileSync(filePath, content, 'utf8');
      }
    }
  }
}

const distDir = path.join(__dirname, 'dist');
if (fs.existsSync(distDir)) {
  fixPaths(distDir);
  console.log('✅ Path aliases fixed');
} else {
  console.error('❌ dist directory not found');
  process.exit(1);
}

