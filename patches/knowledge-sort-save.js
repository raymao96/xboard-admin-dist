const fs = require('fs');
const path = require('path');

module.exports = function() {
    const root = path.join(__dirname, '..');
    const assetsDir = path.join(root, 'assets');
    const jsFile = fs.readdirSync(assetsDir).find(f => f.startsWith('index-') && f.endsWith('.js'));
    if (!jsFile) {
        throw new Error('knowledge-sort-save: 找不到主程式 bundle');
    }
    const filePath = path.join(assetsDir, jsFile);
    let code = fs.readFileSync(filePath, 'utf8');
    let changed = false;

    // 1. 保存排序時，送出當前表格排序後的實際順序（並保留未顯示的篩選項目），保存後清空前端欄位排序狀態
    const oldSaveOrder = 'const f=async()=>{s?TD({ids:a.map(e=>e.id)}).then(()=>{g(),o(!1),gE.success("排序保存成功")}):o(!0)},';
    const newSaveOrder = 'const f=async()=>{if(!s)return void o(!0);const e=_.getSortedRowModel().rows.map(e=>e.original.id),t=new Set(e),n=a.map(e=>e.id).filter(e=>!t.has(e));TD({ids:[...e,...n]}).then(()=>{r([]),g(),o(!1),gE.success("排序保存成功")})},';

    if (code.includes(newSaveOrder)) {
        console.log('[略過] knowledge-sort-save: 保存排序邏輯已經注入過');
    } else {
        if (code.split(oldSaveOrder).length !== 2) {
            throw new Error('knowledge-sort-save: 找不到唯一的知識庫保存排序錨點');
        }
        code = code.replace(oldSaveOrder, newSaveOrder);
        changed = true;
        console.log('[成功] knowledge-sort-save: 已更新保存排序邏輯以尊重欄位排序');
    }

    // 2. 排序模式下拖曳調整時，改以目前表格顯示列順序操作並清空欄位排序，避免表頭排序後拖曳索引錯位
    const oldOnDrop = 'onDrop:(e,t)=>{if(!s)return;e.preventDefault(),e.currentTarget.classList.remove("bg-muted");const n=parseInt(e.dataTransfer.getData("text/plain"));if(n===t)return;const i=[...a],[r]=i.splice(n,1);i.splice(t,0,r),l(i)},showPagination:!s,isLoading:m,mobilePrimaryField:"title",mobileGridFields:["category","language","show"]';
    const newOnDrop = 'onDrop:(e,t)=>{if(!s)return;e.preventDefault(),e.currentTarget.classList.remove("bg-muted");const n=parseInt(e.dataTransfer.getData("text/plain"));if(n===t)return;const i=_.getRowModel().rows.map(e=>e.original),c=new Set(i.map(e=>e.id)),d=a.filter(e=>!c.has(e.id)),[u]=i.splice(n,1);i.splice(t,0,u),r([]),l([...i,...d])},showPagination:!s,isLoading:m,mobilePrimaryField:"title",mobileGridFields:["category","language","show"]';

    if (code.includes(newOnDrop)) {
        console.log('[略過] knowledge-sort-save: 拖曳排序邏輯已經注入過');
    } else {
        if (code.split(oldOnDrop).length !== 2) {
            throw new Error('knowledge-sort-save: 找不到唯一的知識庫拖曳排序錨點');
        }
        code = code.replace(oldOnDrop, newOnDrop);
        changed = true;
        console.log('[成功] knowledge-sort-save: 已更新拖曳排序邏輯');
    }

    if (changed) {
        fs.writeFileSync(filePath, code, 'utf8');
    }
};

if (require.main === module) module.exports();
