const fs = require('fs');
const path = require('path');

const locales = {
    'zh-CN': { dailyTotal: '当日小计' },
    'en-US': { dailyTotal: 'Daily Total' },
    'ru-RU': { dailyTotal: 'Итого за день' },
};

function replaceOnce(source, anchor, replacement) {
    if (source.split(anchor).length !== 2) {
        throw new Error('user-traffic-record-daily-total: missing or ambiguous anchor: ' + anchor);
    }
    return source.replace(anchor, () => replacement);
}

function updateSection(source, keys, fields, depth = 1) {
    const [key, ...rest] = keys;
    const indent = '  '.repeat(depth);
    const section = new RegExp(`^(${indent}"${key}": \\{\n)([\\s\\S]*?)(^${indent}\\})`, 'gm');
    const matches = [...source.matchAll(section)];
    if (matches.length !== 1) {
        throw new Error('user-traffic-record-daily-total: missing or ambiguous section ' + keys.join('.'));
    }
    return source.replace(section, (_, open, body, close) => {
        if (rest.length) return open + updateSection(body, rest, fields, depth + 1) + close;

        const fieldIndent = '  '.repeat(depth + 1);
        for (const [name, value] of Object.entries(fields).reverse()) {
            const field = new RegExp(`^${fieldIndent}"${name}": "(?:[^"\\\\]|\\\\.)*"`, 'm');
            const line = fieldIndent + JSON.stringify(name) + ': ' + JSON.stringify(value);
            body = field.test(body) ? body.replace(field, () => line) : line + ',\n' + body;
        }
        return open + body + close;
    });
}

function patchLocales(root) {
    for (const [locale, text] of Object.entries(locales)) {
        const file = path.join(root, 'locales', locale + '.js');
        const original = fs.readFileSync(file, 'utf8');
        const source = updateSection(original, ['traffic', 'trafficRecord'], { dailyTotal: text.dailyTotal });
        if (source !== original) fs.writeFileSync(file, source);
    }
}

function patchBundle(root) {
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const bundle = html.match(/src="\.\/(assets\/index-[^"?]+\.js)(?:\?[^"]*)?"/)?.[1];
    if (!bundle) throw new Error('user-traffic-record-daily-total: admin bundle not found');
    const file = path.join(root, bundle);
    let code = fs.readFileSync(file, 'utf8');
    if (code.includes('/* user-traffic-record-daily-total */')) return;

    const anchor = 'c.getRowModel().rows?.length?c.getRowModel().rows.map(e=>Q.jsx(IGt,{"data-state":e.getIsSelected()&&"selected",className:"h-10",children:e.getVisibleCells().map(e=>Q.jsx(OGt,{className:"px-2",children:kGt(e.column.columnDef.cell,e.getContext())},e.id))},e.id)):';
    const replacement = [
        'c.getRowModel().rows?.length?(()=>{/* user-traffic-record-daily-total */',
        'const rows=c.getRowModel().rows,',
        'serverTotals=a?.daily_totals&&!Array.isArray(a.daily_totals)?a.daily_totals:null,',
        'fallbackTotals={};',
        'if(!serverTotals){for(const r of rows){const k=String(r.original.record_at),rate=parseFloat(r.original.server_rate);',
        'if(!fallbackTotals[k])fallbackTotals[k]={u:0,d:0,total:0,count:0};',
        'fallbackTotals[k].u+=rate>0?r.original.u/rate:r.original.u;',
        'fallbackTotals[k].d+=rate>0?r.original.d/rate:r.original.d;',
        'fallbackTotals[k].total+=r.original.u+r.original.d;',
        'fallbackTotals[k].count+=1;}}',
        'const out=[];let prevDay=null;',
        'for(const row of rows){const dayKey=String(row.original.record_at);',
        'if(dayKey!==prevDay){prevDay=dayKey;const dt=serverTotals?.[dayKey]??fallbackTotals[dayKey];',
        'if(dt){out.push(Q.jsxs(IGt,{className:"h-10 font-medium",style:{backgroundColor:"color-mix(in srgb, hsl(var(--primary)) 7%, hsl(var(--muted)))",borderTop:"2px solid hsl(var(--border))",borderBottom:"1px solid hsl(var(--border))"},children:[',
        'Q.jsx(OGt,{className:"px-2",style:{boxShadow:"inset 3px 0 0 hsl(var(--primary))"},children:Q.jsx("time",{className:"text-sm font-semibold text-foreground",children:kS(row.original.record_at)})}),',
        'Q.jsx(OGt,{className:"px-2",children:Q.jsx("span",{className:"inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold",style:{backgroundColor:"hsl(var(--primary))",color:"hsl(var(--primary-foreground))"},children:n("trafficRecord.dailyTotal")})}),',
        'Q.jsx(OGt,{className:"px-2",children:Q.jsxs("div",{className:"flex items-center space-x-2",children:[Q.jsx(w8t,{className:"h-4 w-4 text-emerald-500"}),Q.jsx("span",{className:"font-mono text-sm font-semibold text-foreground",children:RS(dt.u)})]})}),',
        'Q.jsx(OGt,{className:"px-2",children:Q.jsxs("div",{className:"flex items-center space-x-2",children:[Q.jsx(C8t,{className:"h-4 w-4 text-blue-500"}),Q.jsx("span",{className:"font-mono text-sm font-semibold text-foreground",children:RS(dt.d)})]})}),',
        'Q.jsx(OGt,{className:"px-2",children:Q.jsx("span",{className:"text-sm text-muted-foreground",children:"—"})}),',
        'Q.jsx(OGt,{className:"px-2",children:Q.jsx("div",{className:"flex items-center justify-end font-mono text-sm font-bold text-foreground",children:RS(dt.total)})})',
        ']},"daily-total-"+dayKey));}}',
        'out.push(Q.jsx(IGt,{"data-state":row.getIsSelected()&&"selected",className:"h-10",children:row.getVisibleCells().map(e=>Q.jsx(OGt,{className:"px-2",children:kGt(e.column.columnDef.cell,e.getContext())},e.id))},row.id));}',
        'return out;})():',
    ].join('');

    code = replaceOnce(code, anchor, replacement);
    fs.writeFileSync(file, code);
}

function patch() {
    const root = path.join(__dirname, '..');
    patchLocales(root);
    patchBundle(root);
}

module.exports = patch;
if (require.main === module) patch();
