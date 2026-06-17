const fs = require('fs');
const path = require('path');

const baseDir = __dirname;
const publicDir = path.join(baseDir, 'public');

if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
    console.log('Created public folder');
}

const itemsToMove = ['index.html', 'script.js', 'styles.css', 'images'];

itemsToMove.forEach(item => {
    const srcPath = path.join(baseDir, item);
    const destPath = path.join(publicDir, item);
    
    if (fs.existsSync(srcPath)) {
        fs.renameSync(srcPath, destPath);
        console.log(`Moved ${item} to public/`);
    } else {
        console.log(`${item} does not exist in root`);
    }
});
