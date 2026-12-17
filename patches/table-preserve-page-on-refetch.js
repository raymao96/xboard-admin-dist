const fs = require('fs');
const path = require('path');

function replaceOnce(source, anchor, replacement) {
    if (source.split(anchor).length !== 2) {
        throw new Error('table-preserve-page-on-refetch: missing or ambiguous anchor');
    }
    return source.replace(anchor, () => replacement);
}

function patch() {
    const root = path.join(__dirname, '..');
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const bundle = html.match(/src="\.\/(assets\/index-[^"?]+\.js)(?:\?[^"]*)?"/)?.[1];
    if (!bundle) throw new Error('table-preserve-page-on-refetch: admin bundle not found');
    const file = path.join(root, bundle);
    const original = fs.readFileSync(file, 'utf8');
    if (original.includes('/* table-preserve-page-on-refetch */')) return;

    const anchor = 'createTable:e=>{let t=!1,n=!1;e._autoResetPageIndex=()=>{var i,r;if(t){if(null!=(i=null!=(r=e.options.autoResetAll)?r:e.options.autoResetPageIndex)?i:!e.options.manualPagination){if(n)return;n=!0,e._queue(()=>{e.resetPageIndex(),n=!1})}}else e._queue(()=>{t=!0})}';
    const replacement = 'createTable:e=>{let t=!1,n=!1,__f=null;const __fk=()=>{try{const s=e.getState();return JSON.stringify([s.columnFilters??null,s.globalFilter??null])}catch{return""}};e._autoResetPageIndex=/* table-preserve-page-on-refetch */()=>{var i,r;if(t){if(null!=(i=null!=(r=e.options.autoResetAll)?r:e.options.autoResetPageIndex)?i:!e.options.manualPagination){if(n)return;n=!0,e._queue(()=>{const fk=__fk();if(__f!==null&&fk!==__f){__f=fk,e.resetPageIndex()}else{__f=fk;const pc=e.getPageCount(),pi=e.getState().pagination?.pageIndex??0;pc>0&&pi>=pc&&e.setPageIndex(pc-1)}n=!1})}}else e._queue(()=>{__f=__fk(),t=!0})}';

    const code = replaceOnce(original, anchor, replacement);
    fs.writeFileSync(file, code);
}

module.exports = patch;
if (require.main === module) patch();
