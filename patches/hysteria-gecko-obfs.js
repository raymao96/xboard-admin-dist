const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { spawnSync } = require('child_process');

const GECKO_LOCALES = {
    'zh-CN': 'Gecko',
    'en-US': 'Gecko',
    'ru-RU': 'Gecko',
};

const BUNDLE_CHECK_RE = /value:"gecko",children:[A-Za-z_$][\w$]*\("dynamic_form\.hysteria\.obfs\.type\.gecko"\)/;
const BUNDLE_ANCHOR_RE = /([A-Za-z_$][\w$]*)\.jsx\(([A-Za-z_$][\w$]*),\{children:\1\.jsx\(([A-Za-z_$][\w$]*),\{children:\1\.jsx\(([A-Za-z_$][\w$]*),\{value:"salamander",children:([A-Za-z_$][\w$]*)\("dynamic_form\.hysteria\.obfs\.type\.salamander"\)\}\)\}\)\}\)/g;

function buildBundleReplacement([, jsxRuntime, selectContent, selectGroup, selectItem, translateFn]) {
    return (
        `${jsxRuntime}.jsx(${selectContent},{children:${jsxRuntime}.jsxs(${selectGroup},{children:[` +
        `${jsxRuntime}.jsx(${selectItem},{value:"salamander",children:${translateFn}("dynamic_form.hysteria.obfs.type.salamander")}),` +
        `${jsxRuntime}.jsx(${selectItem},{value:"gecko",children:${translateFn}("dynamic_form.hysteria.obfs.type.gecko")})` +
        `]})})`
    );
}

function patchBundle(root) {
    const assetsDir = path.join(root, 'assets');
    const bundleFiles = fs.readdirSync(assetsDir).filter(file => /^index-.*\.js$/.test(file));
    if (bundleFiles.length !== 1) {
        throw new Error(`hysteria-gecko-obfs: 預期唯一 index-*.js，實際找到 ${bundleFiles.length} 個`);
    }

    const bundlePath = path.join(assetsDir, bundleFiles[0]);
    const original = fs.readFileSync(bundlePath, 'utf8');

    if (BUNDLE_CHECK_RE.test(original)) {
        console.log('[略過] hysteria-gecko-obfs: bundle 已注入');
        return;
    }

    const matches = [...original.matchAll(BUNDLE_ANCHOR_RE)];
    if (matches.length !== 1) {
        throw new Error(`hysteria-gecko-obfs: 找不到唯一 Hysteria obfs.type 下拉選單錨點（匹配數: ${matches.length}）`);
    }

    const match = matches[0];
    const replacement = buildBundleReplacement(match);
    const code = original.slice(0, match.index) + replacement + original.slice(match.index + match[0].length);

    const check = spawnSync(process.execPath, ['--check', '--input-type=module'], {
        input: code,
        encoding: 'utf8',
    });
    if (check.status !== 0) {
        throw new Error(check.stderr || 'hysteria-gecko-obfs: bundle 語法檢查失敗');
    }

    fs.writeFileSync(bundlePath, code);
    console.log(`[成功] hysteria-gecko-obfs: 已注入 ${bundleFiles[0]}`);
}

function patchLocale(root, locale, label) {
    const filePath = path.join(root, 'locales', `${locale}.js`);
    const original = fs.readFileSync(filePath, 'utf8');

    const hysteriaRe = /(^      "hysteria": \{\n)([\s\S]*?)(\n      \})/gm;
    const hysteriaMatches = [...original.matchAll(hysteriaRe)];
    if (hysteriaMatches.length !== 1) {
        throw new Error(`hysteria-gecko-obfs: ${locale}.js 找不到唯一 hysteria 區塊`);
    }

    const hysteriaBody = hysteriaMatches[0][2];
    const typeRe = /(^          "type": \{\n)([\s\S]*?)(\n          \})/gm;
    const typeMatches = [...hysteriaBody.matchAll(typeRe)];
    if (typeMatches.length !== 1) {
        throw new Error(`hysteria-gecko-obfs: ${locale}.js 找不到唯一 hysteria.obfs.type 區塊`);
    }

    const typeBody = typeMatches[0][2];
    const encodedLabel = JSON.stringify(label);
    const geckoRe = /(^            "gecko": )([^\r\n,]+)(,?)$/m;
    const geckoMatch = typeBody.match(geckoRe);

    let updatedTypeBody;
    let actionLabel;
    if (geckoMatch) {
        if (geckoMatch[2] === encodedLabel) {
            console.log(`[略過] hysteria-gecko-obfs: locales/${locale}.js 已注入`);
            return;
        }
        updatedTypeBody = typeBody.replace(
            geckoRe,
            (_, prefix, _oldVal, suffix) => `${prefix}${encodedLabel}${suffix}`
        );
        actionLabel = '已更新';
    } else {
        const salamanderRe = /(^            "salamander": "Salamander")$/m;
        if (!salamanderRe.test(typeBody)) {
            throw new Error(`hysteria-gecko-obfs: ${locale}.js 找不到 salamander 鍵值錨點`);
        }

        updatedTypeBody = typeBody.replace(
            salamanderRe,
            `$1,\n            "gecko": ${encodedLabel}`
        );
        actionLabel = '已注入';
    }

    const updatedHysteriaBody = hysteriaBody.replace(
        typeRe,
        (_, open, _body, close) => open + updatedTypeBody + close
    );
    const updated = original.replace(
        hysteriaRe,
        (_, open, _body, close) => open + updatedHysteriaBody + close
    );

    const sandbox = { window: {} };
    vm.runInNewContext(updated, sandbox);
    const obfsType = sandbox.window?.XBOARD_TRANSLATIONS?.[locale]?.server?.dynamic_form?.hysteria?.obfs?.type;
    if (!obfsType || obfsType.salamander !== 'Salamander' || obfsType.gecko !== label) {
        throw new Error(`hysteria-gecko-obfs: ${locale}.js 驗證失敗`);
    }

    fs.writeFileSync(filePath, updated);
    console.log(`[成功] hysteria-gecko-obfs: ${actionLabel} locales/${locale}.js`);
}

function patch() {
    const root = path.join(__dirname, '..');
    patchBundle(root);
    for (const [locale, label] of Object.entries(GECKO_LOCALES)) {
        patchLocale(root, locale, label);
    }
}

module.exports = patch;
if (require.main === module) patch();
