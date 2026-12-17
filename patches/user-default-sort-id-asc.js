const fs = require('fs');
const path = require('path');

function replaceOnce(source, anchor, replacement) {
    if (source.split(anchor).length !== 2) {
        throw new Error('user-default-sort-id-asc: missing or ambiguous anchor');
    }
    return source.replace(anchor, () => replacement);
}

function patch() {
    const root = path.join(__dirname, '..');
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const bundle = html.match(/src="\.\/(assets\/index-[^"?]+\.js)(?:\?[^"]*)?"/)?.[1];
    if (!bundle) throw new Error('user-default-sort-id-asc: admin bundle not found');
    const file = path.join(root, bundle);
    const original = fs.readFileSync(file, 'utf8');
    if (original.includes('/* user-default-sort-id-asc */')) return;

    const anchor = 'function G8t(){const[e]=Hg(),[t,n]=H.useState({}),[i,r]=H.useState({is_admin:!1,is_staff:!1}),[s,o]=H.useState([]),[a,l]=H.useState([]),[c,d]=H.useState({pageIndex:0,pageSize:20});';
    const replacement = 'function G8t(){const[e]=Hg(),[t,n]=H.useState({}),[i,r]=H.useState({is_admin:!1,is_staff:!1}),[s,o]=H.useState([]),[a,l]=H.useState(/* user-default-sort-id-asc */[{id:"id",desc:!1}]),[c,d]=H.useState({pageIndex:0,pageSize:20});';

    const code = replaceOnce(original, anchor, replacement);
    fs.writeFileSync(file, code);
}

module.exports = patch;
if (require.main === module) patch();
