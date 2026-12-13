const fs = require('fs');
const path = require('path');

module.exports = function () {
    const root = path.join(__dirname, '..');
    const assetsDir = path.join(root, 'assets');
    const jsFile = fs.readdirSync(assetsDir).find(f => f.startsWith('index-') && f.endsWith('.js'));
    if (!jsFile) throw new Error('ticket-sidebar-layout: 找不到主程式 bundle');
    const filePath = path.join(assetsDir, jsFile);
    let code = fs.readFileSync(filePath, 'utf8');
    let changed = false;

    const replacements = [
        {
            name: '工單側邊欄卡片防擠壓與溢出截斷',
            anchor: 'function v9t({ticket:e,isActive:t,onClick:n}){const{t:i}=jy("ticket"),r=m9t(e,i);return Q.jsxs("div",{className:Im("flex cursor-pointer flex-col border-b p-4 hover:bg-accent/50",t&&"bg-accent"),onClick:n,children:[Q.jsxs("div",{className:"flex items-center justify-between gap-2",children:[Q.jsx("h4",{className:"flex-1 truncate font-medium",children:e.subject}),Q.jsx(nKt,{variant:r.variant,className:"shrink-0",children:r.label})]}),Q.jsx("div",{className:"mt-1 truncate text-sm text-muted-foreground",children:e.user?.email}),Q.jsxs("div",{className:"mt-2 flex items-center justify-between gap-2 text-xs",children:[Q.jsx("time",{className:"truncate text-muted-foreground",children:SS(e.updated_at)}),Q.jsx("div",{className:Im("rounded-full border px-2 py-0.5 text-xs font-medium",(e=>{switch(e){case lqt.HIGH:return"bg-red-50 text-red-600 border-red-200";case lqt.MIDDLE:return"bg-yellow-50 text-yellow-600 border-yellow-200";case lqt.LOW:return"bg-green-50 text-green-600 border-green-200";default:return"bg-gray-50 text-gray-600 border-gray-200"}})(e.level)),children:i("level."+(e.level===lqt.LOW?"low":e.level===lqt.MIDDLE?"medium":"high"))})]})]})}',
            expected: 'function v9t({ticket:e,isActive:t,onClick:n}){const{t:i}=jy("ticket"),r=m9t(e,i);return Q.jsxs("div",{className:Im("flex w-full min-w-0 max-w-full cursor-pointer flex-col overflow-hidden border-b p-4 hover:bg-accent/50",t&&"bg-accent"),onClick:n,children:[Q.jsxs("div",{className:"flex min-w-0 items-center justify-between gap-2",children:[Q.jsx("h4",{className:"min-w-0 flex-1 truncate font-medium",title:e.subject,children:e.subject}),Q.jsx(nKt,{variant:r.variant,className:"shrink-0 whitespace-nowrap",children:r.label})]}),Q.jsx("div",{className:"mt-1 min-w-0 truncate text-sm text-muted-foreground",title:e.user?.email,children:e.user?.email}),Q.jsxs("div",{className:"mt-2 flex min-w-0 items-center justify-between gap-2 text-xs",children:[Q.jsx("time",{className:"min-w-0 truncate text-muted-foreground",children:SS(e.updated_at)}),Q.jsx("div",{className:Im("shrink-0 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium",(e=>{switch(e){case lqt.HIGH:return"bg-red-50 text-red-600 border-red-200";case lqt.MIDDLE:return"bg-yellow-50 text-yellow-600 border-yellow-200";case lqt.LOW:return"bg-green-50 text-green-600 border-green-200";default:return"bg-gray-50 text-gray-600 border-gray-200"}})(e.level)),children:i("level."+(e.level===lqt.LOW?"low":e.level===lqt.MIDDLE?"medium":"high"))})]})]})}'
        },
        {
            name: '手機版工單列表標題避開左側關閉按鈕',
            anchor: 'Q.jsx("p",{className:"text-xs font-semibold uppercase tracking-wider text-muted-foreground",children:s("list.title")})',
            expected: 'Q.jsx("p",{"data-ticket-sidebar-title":"true",className:"text-xs font-semibold uppercase tracking-wider text-muted-foreground",children:s("list.title")})'
        },
        {
            name: '修正工單側邊欄 Radix ScrollArea display:table 橫向撐開與手機版標題定位',
            anchor: 'Q.jsx(Gqt,{className:"flex-1",children:Q.jsx("div",{className:"w-full",children:L?Q.jsx(_9t,{}):0===P.length?Q.jsx("div",{className:"flex h-full items-center justify-center p-4 text-sm text-muted-foreground",children:A?s("list.no_search_results"):n===aqt.CLOSED?s("list.no_closed_tickets"):s("list.no_open_tickets")}):P.map(e=>Q.jsx(v9t,{ticket:e,isActive:e.id===_,onClick:()=>{v(e.id),d&&w(!0)}},e.id))})})',
            previous: 'Q.jsxs(Q.Fragment,{children:[Q.jsx("style",{children:"[data-ticket-sidebar-scroll] [data-radix-scroll-area-viewport]>div{display:block!important;width:100%!important;min-width:0!important;}"}),Q.jsx(Gqt,{"data-ticket-sidebar-scroll":"true",className:"flex-1 min-w-0",children:Q.jsx("div",{className:"w-full min-w-0",children:L?Q.jsx(_9t,{}):0===P.length?Q.jsx("div",{className:"flex h-full items-center justify-center p-4 text-sm text-muted-foreground",children:A?s("list.no_search_results"):n===aqt.CLOSED?s("list.no_closed_tickets"):s("list.no_open_tickets")}):P.map(e=>Q.jsx(v9t,{ticket:e,isActive:e.id===_,onClick:()=>{v(e.id),d&&w(!0)}},e.id))})})]})',
            expected: 'Q.jsxs(Q.Fragment,{children:[Q.jsx("style",{children:"[data-ticket-sidebar-scroll] [data-radix-scroll-area-viewport]>div{display:block!important;width:100%!important;min-width:0!important;}@media (max-width:767px){[data-ticket-sidebar-title]{display:flex;align-items:center;min-height:2.25rem;padding-left:2.75rem;}}"}),Q.jsx(Gqt,{"data-ticket-sidebar-scroll":"true",className:"flex-1 min-w-0",children:Q.jsx("div",{className:"w-full min-w-0",children:L?Q.jsx(_9t,{}):0===P.length?Q.jsx("div",{className:"flex h-full items-center justify-center p-4 text-sm text-muted-foreground",children:A?s("list.no_search_results"):n===aqt.CLOSED?s("list.no_closed_tickets"):s("list.no_open_tickets")}):P.map(e=>Q.jsx(v9t,{ticket:e,isActive:e.id===_,onClick:()=>{v(e.id),d&&w(!0)}},e.id))})})]})'
        }
    ];

    for (const item of replacements) {
        if (code.includes(item.expected)) {
            continue;
        }
        const previousList = Array.isArray(item.previous)
            ? item.previous
            : item.previous
                ? [item.previous]
                : [];
        const source = previousList.find(prev => code.includes(prev)) || item.anchor;
        if (code.split(source).length !== 2) {
            throw new Error(`ticket-sidebar-layout: 找不到唯一錨點 (${item.name})`);
        }
        code = code.replace(source, item.expected);
        changed = true;
    }

    if (changed) {
        const check = require('child_process').spawnSync(process.execPath, ['--check', '--input-type=module'], {
            input: code,
            encoding: 'utf8'
        });
        if (check.status !== 0) {
            throw new Error(check.stderr || 'ticket-sidebar-layout: bundle 語法錯誤');
        }
        fs.writeFileSync(filePath, code, 'utf8');
        console.log('[成功] ticket-sidebar-layout: 已修正工單側邊欄橫向撐開與手機版標題遮擋問題');
    } else {
        console.log('[略過] ticket-sidebar-layout: 已經注入過');
    }

    const manifestPath = path.join(root, 'manifest.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const entry = manifest['index.html'];
    if (entry && entry.file) {
        const assetPath = entry.file.split('?')[0];
        const query = entry.file.includes('?') ? entry.file.split('?')[1] : '';
        const params = new URLSearchParams(query);
        if (params.get('ticket-sidebar-layout') !== '2') {
            params.set('ticket-sidebar-layout', '2');
            const versionedAsset = `${assetPath}?${params.toString()}`;
            entry.file = versionedAsset;
            fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

            const indexPath = path.join(root, 'index.html');
            let html = fs.readFileSync(indexPath, 'utf8');
            const asset = './' + assetPath;
            const scriptPattern = new RegExp(asset.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:\\?[^"\\s]*)?(?=")', 'g');
            if ((html.match(scriptPattern) || []).length === 1) {
                html = html.replace(scriptPattern, './' + versionedAsset);
                fs.writeFileSync(indexPath, html, 'utf8');
            }
        }
    }
};

if (require.main === module) module.exports();
