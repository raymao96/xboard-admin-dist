const fs = require('fs');
const path = require('path');

function replaceOnce(source, anchor, replacement) {
    if (source.split(anchor).length !== 2) {
        throw new Error('user-traffic-record-node: missing or ambiguous anchor: ' + anchor);
    }
    return source.replace(anchor, () => replacement);
}

function patch() {
    const root = path.join(__dirname, '..');
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const bundle = html.match(/src="\.\/(assets\/index-[^"?]+\.js)(?:\?[^"]*)?"/)?.[1];
    if (!bundle) throw new Error('user-traffic-record-node: admin bundle not found');
    const file = path.join(root, bundle);
    let code = fs.readFileSync(file, 'utf8');
    if (code.includes('id:"server_name",/* user-traffic-record-node */')) return;

    const recordTime = 'N8t=[{accessorKey:"record_at",header:"时间",cell:({row:e})=>Q.jsx("div",{className:"flex items-center space-x-2",children:Q.jsx("time",{className:"text-sm text-muted-foreground",children:kS(e.original.record_at)})})},';
    const column = [
        '{id:"server_name",/* user-traffic-record-node */ header:t("trafficRecord.node"),',
        'cell:({row})=>{const{server_name:name,server_id:id}=row.original,',
        'legacy=!name&&id==null,label=name||(legacy?t("trafficRecord.unknownNode"):"Node #"+id);',
        'return Q.jsx("span",{title:label,className:Im("block truncate text-sm",legacy&&"text-muted-foreground"),',
        'style:{maxWidth:"clamp(7rem, 24vw, 14rem)"},children:label})}},',
    ].join('');
    code = replaceOnce(code, recordTime + '{accessorKey:"u",',
        recordTime.replace('N8t=[', 'N8t=t=>[') + column + '{accessorKey:"u",');

    code = replaceOnce(code, 'c=NGt({data:a?.data??[],columns:N8t,pageCount:',
        'trafficColumns=N8t(n),c=NGt({data:a?.data??[],columns:trafficColumns,pageCount:');
    code = replaceOnce(code, 'length:N8t.length', 'length:trafficColumns.length');
    code = replaceOnce(code, 'colSpan:N8t.length', 'colSpan:trafficColumns.length');

    const dialog = 'Q.jsxs(ptt,{className:"sm:max-w-[700px]",children:[Q.jsx(mtt,{children:Q.jsx(_tt,{children:n("trafficRecord.title")})}),Q.jsxs("div",{className:"space-y-4",children:[Q.jsx("div",{className:"rounded-md border",';
    code = replaceOnce(code, dialog, dialog.replace('sm:max-w-[700px]",',
        'sm:max-w-[820px]",style:{maxWidth:"min(820px, calc(100vw - 2rem))"},')
        .replace('rounded-md border', 'rounded-md border overflow-x-auto'));
    fs.writeFileSync(file, code);
}

module.exports = patch;
if (require.main === module) patch();
