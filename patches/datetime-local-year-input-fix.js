const fs = require('fs');
const path = require('path');

const MARKER = '/* datetime-local-year-input-fix */';

function replaceOnce(source, anchor, replacement) {
    if (source.split(anchor).length !== 2) {
        throw new Error('datetime-local-year-input-fix: missing or ambiguous anchor');
    }
    return source.replace(anchor, () => replacement);
}

function patch() {
    const root = path.join(__dirname, '..');
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const bundle = html.match(/src="\.\/(assets\/index-[^"?]+\.js)(?:\?[^"]*)?"/)?.[1];
    if (!bundle) throw new Error('datetime-local-year-input-fix: admin bundle not found');
    const file = path.join(root, bundle);
    const original = fs.readFileSync(file, 'utf8');
    if (original.includes(MARKER)) return;

    const userExpireAnchor = 'Q.jsx(u8e,{type:"datetime-local",step:"1",value:SS(t.value,"yyyy-MM-dd\'T\'HH:mm:ss"),onChange:e=>{const n=new Date(e.target.value);isNaN(n.getTime())||t.onChange(Math.floor(n.getTime()/1e3))},className:"flex-1"})';
    const userExpireReplacement = `Q.jsx(u8e,{type:"datetime-local",step:"1",value:SS(t.value,"yyyy-MM-dd'T'HH:mm:ss"),onChange:e=>{${MARKER}const n=new Date(e.target.value),i=n.getFullYear();!isNaN(n.getTime())&&i>=1970&&i<=2100&&t.onChange(Math.floor(n.getTime()/1e3))},onBlur:e=>{const s=SS(t.value,"yyyy-MM-dd'T'HH:mm:ss");s&&e.target.value!==s&&(e.target.value=s)},className:"flex-1"})`;

    const rangeAnchor = 'Q.jsx(u8e,{type:"datetime-local",step:"1",value:SS(m.watch(e),"yyyy-MM-dd\'T\'HH:mm:ss"),onChange:t=>{const n=new Date(t.target.value);m.setValue(e,Math.floor(n.getTime()/1e3))},className:"h-8 [&::-webkit-calendar-picker-indicator]:hidden"})';
    const rangeReplacement = `Q.jsx(u8e,{type:"datetime-local",step:"1",value:SS(m.watch(e),"yyyy-MM-dd'T'HH:mm:ss"),onChange:t=>{const n=new Date(t.target.value),i=n.getFullYear();!isNaN(n.getTime())&&i>=1970&&i<=2100&&m.setValue(e,Math.floor(n.getTime()/1e3))},onBlur:t=>{const s=SS(m.watch(e),"yyyy-MM-dd'T'HH:mm:ss");s&&t.target.value!==s&&(t.target.value=s)},className:"h-8 [&::-webkit-calendar-picker-indicator]:hidden"})`;

    let code = replaceOnce(original, userExpireAnchor, userExpireReplacement);
    code = replaceOnce(code, rangeAnchor, rangeReplacement);
    fs.writeFileSync(file, code);
}

module.exports = patch;
if (require.main === module) patch();
