const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const patchesDir = path.join(__dirname, 'patches');

// 1. 自動讀取 patches 目錄下的所有 .js 檔案
const patchFiles = fs.readdirSync(patchesDir).filter(file => file.endsWith('.js')).sort();

console.log('--- 開始應用補丁 ---');

patchFiles.forEach(file => {
    try {
        const patchPath = path.join(patchesDir, file);
        const patchFunction = require(patchPath);
        
        if (typeof patchFunction === 'function') {
            console.log(`[執行] 應用補丁: ${file}`);
            patchFunction();
        } else {
            console.warn(`[略過] ${file} 沒有導出 function`);
        }
    } catch (e) {
        console.error(`[失敗] 執行 ${file} 時發生錯誤:`, e);
    }
});

// 2. 依主 bundle 內容自動更新 index.html 與 manifest.json 的快取版本號 (?v=<hash>)
function syncBundleCacheHash() {
    const manifestPath = path.join(__dirname, 'manifest.json');
    const indexPath = path.join(__dirname, 'index.html');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const entry = manifest['index.html'];
    if (!entry || !entry.file) {
        console.warn('[略過] 找不到 manifest.json 中的 index.html 入口');
        return;
    }

    const [assetPath, existingQuery = ''] = entry.file.split('?');
    const bundlePath = path.join(__dirname, assetPath);
    if (!fs.existsSync(bundlePath)) {
        console.warn(`[略過] 找不到主 bundle: ${assetPath}`);
        return;
    }

    const hash = crypto.createHash('sha256').update(fs.readFileSync(bundlePath)).digest('hex').slice(0, 8);
    const params = new URLSearchParams(existingQuery);
    const prevHash = params.get('v');
    params.set('v', hash);
    const versionedAsset = `${assetPath}?${params.toString()}`;

    let updated = false;
    if (entry.file !== versionedAsset) {
        entry.file = versionedAsset;
        fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
        updated = true;
    }

    let html = fs.readFileSync(indexPath, 'utf8');
    const assetRef = './' + assetPath;
    const scriptPattern = new RegExp(assetRef.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:\\?[^"\\s]*)?(?=")', 'g');
    const nextHtml = html.replace(scriptPattern, './' + versionedAsset);
    if (nextHtml !== html) {
        fs.writeFileSync(indexPath, nextHtml, 'utf8');
        updated = true;
    }

    if (updated) {
        console.log(`[快取] 已更新 bundle 版本雜湊: v=${hash} (原: ${prevHash || '無'})`);
    } else {
        console.log(`[快取] bundle 版本雜湊未變更: v=${hash}`);
    }
}

syncBundleCacheHash();

console.log('--- 所有補丁處理完畢 ---');
