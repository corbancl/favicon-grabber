/**
 * 图标生成器
 * 运行: node gen_icons.js
 */

const fs = require('fs');
const path = require('path');

// 简单的PNG生成器 (1x1像素作为占位符，实际使用需要真实图片)
const sizes = [16, 32, 48, 128];

// 创建一个简单的SVG，然后转换为PNG
const svgTemplate = (size) => `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="logoGrad" x1="0" y1="0" x2="${size}" y2="${size}" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#f97316"/>
      <stop offset="100%" stop-color="#fb923c"/>
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="${size * 0.25}" fill="url(#logoGrad)"/>
  <circle cx="${size * 0.5}" cy="${size * 0.5}" r="${size * 0.3}" fill="#fff"/>
  <circle cx="${size * 0.5}" cy="${size * 0.5}" r="${size * 0.12}" fill="url(#logoGrad)"/>
</svg>`;

// 生成SVG文件
const iconsDir = path.join(__dirname, 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

sizes.forEach(size => {
  const svg = svgTemplate(size);
  fs.writeFileSync(path.join(iconsDir, `icon${size}.svg`), svg);
  console.log(`✅ Generated icon${size}.svg`);
});

console.log('\n📝 请使用在线工具将SVG转换为PNG:');
console.log('   https://svgtopng.com/');
console.log('   或使用 ImageMagick: convert icon16.svg icon16.png');
