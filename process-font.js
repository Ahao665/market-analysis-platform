const fs = require('fs');
const path = require('path');

// 支持的字体格式
const SUPPORTED_FORMATS = {
    ttf: 'TrueType',
    otf: 'OpenType',
    woff: 'Web Open Font Format',
    woff2: 'Web Open Font Format 2.0',
    eot: 'Embedded OpenType'
};

// 转换字体文件为base64
function convertFontToBase64(fontPath) {
    try {
        const fontBuffer = fs.readFileSync(fontPath);
        return fontBuffer.toString('base64');
    } catch (error) {
        console.error(`Error reading font file: ${error.message}`);
        return null;
    }
}

// 生成CSS @font-face
function generateFontFace(fontName, base64Content, format) {
    return `
@font-face {
    font-family: '${fontName}';
    src: url(data:font/${format};charset=utf-8;base64,${base64Content}) format('${format}');
    font-weight: normal;
    font-style: normal;
}`;
}

// 生成JavaScript模块
function generateJSModule(fontName, base64Content) {
    return `export default "${base64Content}";`;
}

// 字体子集化处理
async function subsetFont(inputPath, outputPath, text) {
    const Fontmin = (await import('fontmin')).default;
    return new Promise((resolve, reject) => {
        const fontmin = new Fontmin()
            .src(inputPath)
            .dest(outputPath)
            .use(Fontmin.glyph({
                text,
                hinting: false
            }));

        fontmin.run((err, files) => {
            if (err) {
                reject(err);
                return;
            }
            resolve(files);
        });
    });
}

// 主处理函数
async function processFont(inputPath, outputDir, options = {}) {
    const {
        format = 'woff2',
        generateCSS = true,
        generateJS = true,
        fontName = path.basename(inputPath, path.extname(inputPath)),
        subsetText = null
    } = options;

    // 检查输入文件是否存在
    if (!fs.existsSync(inputPath)) {
        console.error(`Font file not found: ${inputPath}`);
        return;
    }

    // 创建输出目录
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    let processedFontPath = inputPath;

    // 如果提供了子集化文本，进行子集化处理
    if (subsetText) {
        console.log('Processing font subset...');
        const subsetOutputPath = path.join(outputDir, `${fontName}-subset.ttf`);
        try {
            await subsetFont(inputPath, outputDir, subsetText);
            processedFontPath = subsetOutputPath;
            console.log('Font subset processing completed');
        } catch (error) {
            console.error('Error during font subsetting:', error);
            return;
        }
    }

    // 转换字体为base64
    const base64Content = convertFontToBase64(processedFontPath);
    if (!base64Content) return;

    // 生成输出文件
    if (generateCSS) {
        const cssContent = generateFontFace(fontName, base64Content, format);
        fs.writeFileSync(
            path.join(outputDir, `${fontName}.css`),
            cssContent
        );
    }

    if (generateJS) {
        const jsContent = generateJSModule(fontName, base64Content);
        fs.writeFileSync(
            path.join(outputDir, `${fontName}.js`),
            jsContent
        );
    }

    console.log(`Font processing completed for: ${fontName}`);
}

// 使用示例
const inputFont = process.argv[2];
const outputDir = process.argv[3] || 'public/fonts';
const subsetText = process.argv[4]; // 可选的子集化文本

if (inputFont) {
    processFont(inputFont, outputDir, {
        format: 'woff2',
        generateCSS: true,
        generateJS: true,
        subsetText
    }).catch(error => {
        console.error('Error processing font:', error);
    });
} else {
    console.log('Please provide a font file path as an argument');
    console.log('Usage: node process-font.js <font-file-path> [output-directory] [subset-text]');
} 
