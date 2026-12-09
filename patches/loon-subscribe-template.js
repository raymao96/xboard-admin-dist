const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { spawnSync } = require('child_process');

const LOON_LOCALES = {
    'zh-CN': {
        title: 'Loon 配置模板',
        description: '配置 Loon 订阅模板，留空则输出纯节点列表',
    },
    'en-US': {
        title: 'Loon Template',
        description: 'Configure Loon subscription template. Leave empty to output raw node list.',
    },
    'ru-RU': {
        title: 'Шаблон Loon',
        description: 'Настройка шаблона подписки Loon. Оставьте пустым для вывода списка узлов.',
    },
};

const BUNDLE_PATCHES = [
    {
        name: 'schema',
        check: 'subscribe_template_loon:cy().optional().default("")',
        anchor: 'subscribe_template_surfboard:cy().optional().default("")',
        replacement: 'subscribe_template_surfboard:cy().optional().default(""),subscribe_template_loon:cy().optional().default("")',
    },
    {
        name: 'tabs',
        check: '{key:"loon",label:"Loon",language:"ini"}',
        anchor: '{key:"surfboard",label:"Surfboard",language:"ini"}',
        replacement: '{key:"surfboard",label:"Surfboard",language:"ini"},{key:"loon",label:"Loon",language:"ini"}',
    },
    {
        name: 'defaultValues',
        check: 'subscribe_template_loon:""',
        anchor: 'subscribe_template_surfboard:""',
        replacement: 'subscribe_template_surfboard:"",subscribe_template_loon:""',
    },
];

function patchBundle(root) {
    const assetsDir = path.join(root, 'assets');
    const bundleFiles = fs.readdirSync(assetsDir).filter(file => /^index-.*\.js$/.test(file));
    if (bundleFiles.length !== 1) {
        throw new Error(`loon-subscribe-template: 預期唯一 index-*.js，實際找到 ${bundleFiles.length} 個`);
    }

    const bundlePath = path.join(assetsDir, bundleFiles[0]);
    const original = fs.readFileSync(bundlePath, 'utf8');
    let code = original;

    for (const item of BUNDLE_PATCHES) {
        if (code.includes(item.check)) {
            continue;
        }
        if (code.split(item.anchor).length !== 2) {
            throw new Error(`loon-subscribe-template: 找不到唯一 bundle 錨點 (${item.name})`);
        }
        code = code.replace(item.anchor, () => item.replacement);
    }

    if (code === original) {
        console.log('[略過] loon-subscribe-template: bundle 已注入');
        return;
    }

    const check = spawnSync(process.execPath, ['--check', '--input-type=module'], {
        input: code,
        encoding: 'utf8',
    });
    if (check.status !== 0) {
        throw new Error(check.stderr || 'loon-subscribe-template: bundle 語法檢查失敗');
    }

    fs.writeFileSync(bundlePath, code);
    console.log(`[成功] loon-subscribe-template: 已注入 ${bundleFiles[0]}`);
}

function patchLocale(root, locale, texts) {
    const filePath = path.join(root, 'locales', `${locale}.js`);
    const original = fs.readFileSync(filePath, 'utf8');

    const sectionRe = /(^    "subscribe_template": \{\n)([\s\S]*?)(\n    \})/gm;
    const matches = [...original.matchAll(sectionRe)];
    if (matches.length !== 1) {
        throw new Error(`loon-subscribe-template: ${locale}.js 找不到唯一 subscribe_template 區塊`);
    }

    const sectionBody = matches[0][2];
    if (/\n      "loon": \{/.test('\n' + sectionBody)) {
        console.log(`[略過] loon-subscribe-template: locales/${locale}.js 已注入`);
        return;
    }

    const surfboardRe = /(      "surfboard": \{\n[\s\S]*?\n      \})/;
    if (!surfboardRe.test(sectionBody)) {
        throw new Error(`loon-subscribe-template: ${locale}.js 找不到 surfboard 區塊錨點`);
    }

    const loonBlock = [
        '      "loon": {',
        `        "title": ${JSON.stringify(texts.title)},`,
        `        "description": ${JSON.stringify(texts.description)}`,
        '      }',
    ].join('\n');

    const updatedSectionBody = sectionBody.replace(surfboardRe, `$1,\n${loonBlock}`);
    const updated = original.replace(sectionRe, (_, open, _body, close) => open + updatedSectionBody + close);

    const sandbox = { window: {} };
    vm.runInNewContext(updated, sandbox);
    const loonEntry = sandbox.window?.XBOARD_TRANSLATIONS?.[locale]?.settings?.subscribe_template?.loon;
    if (!loonEntry || loonEntry.title !== texts.title || loonEntry.description !== texts.description) {
        throw new Error(`loon-subscribe-template: ${locale}.js 驗證失敗`);
    }

    fs.writeFileSync(filePath, updated);
    console.log(`[成功] loon-subscribe-template: 已注入 locales/${locale}.js`);
}

function patch() {
    const root = path.join(__dirname, '..');
    patchBundle(root);
    for (const [locale, texts] of Object.entries(LOON_LOCALES)) {
        patchLocale(root, locale, texts);
    }
}

module.exports = patch;
if (require.main === module) patch();
