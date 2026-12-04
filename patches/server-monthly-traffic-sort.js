const fs = require('fs');
const path = require('path');

function replaceOnce(source, anchor, replacement) {
    if (source.split(anchor).length !== 2) {
        throw new Error('server-monthly-traffic-sort: missing or ambiguous anchor: ' + anchor);
    }
    return source.replace(anchor, () => replacement);
}

function patch() {
    const root = path.join(__dirname, '..');
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const bundle = html.match(/src="\.\/(assets\/index-[^"?]+\.js)(?:\?[^"]*)?"/)?.[1];
    if (!bundle) throw new Error('server-monthly-traffic-sort: admin bundle not found');
    const file = path.join(root, bundle);
    const original = fs.readFileSync(file, 'utf8');
    if (original.includes('id:"traffic",accessorFn:/* monthly-traffic-sort */')) return;

    const start = 'id:"traffic",header:({column:e})=>Q.jsx(eQt,{column:e,title:t("columns.traffic.title"),tooltip:t("columns.traffic.tooltip")})';
    const end = 'size:120,enableSorting:!1,enableHiding:!0},{id:"actions",';
    const offset = original.indexOf(start);
    const endOffset = original.indexOf(end, offset);
    if (offset < 0 || endOffset < 0 || original.indexOf(start, offset + 1) !== -1 ||
        original.indexOf('},{id:', offset) !== endOffset + end.indexOf('},{id:')) {
        throw new Error('server-monthly-traffic-sort: traffic column boundaries changed');
    }

    const updatedStart = start.replace('id:"traffic",', 'id:"traffic",accessorFn:/* monthly-traffic-sort */e=>(e.u||0)+(e.d||0),sortDescFirst:!1,')
        .replace('eQt,{column:e,', 'eQt,{column:{...e,toggleSorting:()=>e.toggleSorting()},');
    let code = original.slice(0, offset) + updatedStart + original.slice(offset + start.length, endOffset)
        + end.replace('enableSorting:!1', 'enableSorting:!0') + original.slice(endOffset + end.length);

    const limitInput = 'placeholder:e("form.traffic_limit.placeholder"),...t,value:t.value||"",className:"h-8 font-mono text-xs"})}),';
    code = replaceOnce(code, limitInput, limitInput
        + 'Q.jsx("p",{className:"text-[10px] text-muted-foreground",children:e("form.traffic_limit.hint")}),');
    fs.writeFileSync(file, code);
}

module.exports = patch;
if (require.main === module) patch();
