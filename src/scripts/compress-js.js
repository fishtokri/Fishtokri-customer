const fs = require('fs');
const path = require('path');
const terser = require('terser');
//bellow is local dist path
const distPath = path.join('D:', 'vishal','fishtokri-customer-DOCS', '10-07-2024','Archive 2', 'dist', 'Fish-Tokri', 'browser');

async function analyzeFile(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    const result = await terser.minify(content, {
        compress: {
            dead_code: true,
            unused: true,
            drop_console: true,
            drop_debugger: true,
            keep_fargs: false,
            passes: 3
        },
        mangle: {
            toplevel: true,
        },
        output: {
            comments: false,
            beautify: false,
        }
    });

    console.log(`File: ${filePath}`);
    console.log('Original size:', content.length);
    console.log('Minified size:', result.code.length);
    console.log('Potential savings:', content.length - result.code.length);
    console.log('---------------------------');

    // Save the minified file back to the same location (optional)
    fs.writeFileSync(filePath, result.code, 'utf8');
}

async function analyzeDirectory(directoryPath) {
    const files = fs.readdirSync(directoryPath);
    for (const file of files) {
        const filePath = path.join(directoryPath, file);
        if (fs.lstatSync(filePath).isFile() && file.endsWith('.js')) {
            await analyzeFile(filePath);
        }
    }
}

analyzeDirectory(distPath).catch(console.error);
