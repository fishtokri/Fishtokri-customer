const exec = require('child_process').exec;
const fs = require('fs');
const path = require('path');

function getFilesizeInKiloBytes(filename) {
    try {
        var stats = fs.statSync(filename);
        var fileSizeInBytes = stats.size / 1024;
        return fileSizeInBytes.toFixed(2);
    } catch (err) {
        console.error(`Error getting file size for ${filename}:`, err.message);
        return '0';
    }
}

function getFilesFromPath(dir, extension) {
    try {
        let files = fs.readdirSync(dir);
        return files.filter((e) => path.extname(e).toLowerCase() === extension);
    } catch (err) {
        console.error(`Error reading directory ${dir}:`, err.message);
        return [];
    }
}

// bellow dist path 
const cssDir = path.resolve('./dist/Fish-Tokri/browser');
console.log('CSS Directory:', cssDir);

const files = getFilesFromPath(cssDir, '.css');
console.log('CSS files found:', files);

let data = [];

if (!files || files.length <= 0) {
    console.log('Cannot find style files to purge');
    process.exit(1);
}

for (let f of files) {
    const filePath = path.join(cssDir, f);
    console.log('Processing file:', filePath);
    const originalSize = getFilesizeInKiloBytes(filePath) + 'kb';
    var o = { file: f, originalSize: originalSize, newSize: '' };
    data.push(o);
}

console.log('Run PurgeCSS...');

// Construct the command with absolute paths
const purgecssPath = path.resolve('./node_modules/purgecss/bin/purgecss.js');
const command = `node "${purgecssPath}" --css "${cssDir}"${path.sep}*.css --content "${cssDir}"${path.sep}index.html "${cssDir}"${path.sep}*.js --output "${cssDir}"`;

console.log('Executing command:', command);

exec(command, function (error, stdout, stderr) {
    if (error) {
        console.error(`PurgeCSS error: ${error.message}`);
        process.exit(1);
    }
    if (stderr) {
        console.error(`PurgeCSS stderr: ${stderr}`);
        process.exit(1);
    }
    console.log('PurgeCSS done');
    console.log(stdout);

    for (let d of data) {
        const newSize = getFilesizeInKiloBytes(path.join(cssDir, d.file)) + 'kb';
        d.newSize = newSize;
    }
    console.table(data);
});