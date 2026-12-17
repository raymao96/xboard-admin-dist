const fs = require('fs');
const path = require('path');

module.exports = function() {
    const root = path.join(__dirname, '..');
    const assetsDir = path.join(root, 'assets');
    const jsFile = fs.readdirSync(assetsDir).find(f => f.startsWith('index-') && f.endsWith('.js'));
    if (!jsFile) {
        throw new Error('knowledge-language-column: 找不到主程式 bundle');
    }
    const filePath = path.join(assetsDir, jsFile);
    let code = fs.readFileSync(filePath, 'utf8');
    let changed = false;

    // 1. 在知識庫表格欄位 (e4t) 的 category 後方注入 language 欄位，並調整 category 寬度避免擠壓
    const oldCategoryCol = '{accessorKey:"category",header:({column:e})=>Q.jsx(eQt,{column:e,title:n("columns.category")}),cell:({row:e})=>Q.jsx(nKt,{variant:"secondary",className:"max-w-[180px] truncate",children:e.getValue("category")}),enableSorting:!0,size:1800},';
    const newCategoryAndLanguageCols = '{accessorKey:"category",header:({column:e})=>Q.jsx(eQt,{column:e,title:n("columns.category")}),cell:({row:e})=>Q.jsx(nKt,{variant:"secondary",className:"max-w-[180px] truncate",children:e.getValue("category")}),enableSorting:!0,size:220},{accessorKey:"language",header:({column:e})=>Q.jsx(eQt,{column:e,title:n("columns.language")}),cell:({row:e})=>{const t=e.getValue("language");return t?Q.jsx(nKt,{variant:"outline",className:"whitespace-nowrap",children:n(`languages.${t}`,{defaultValue:t})}):Q.jsx("span",{className:"text-muted-foreground",children:"-"})},filterFn:(e,t,n)=>!n?.length||n.includes(e.getValue(t)),enableSorting:!0,size:180},';

    if (code.includes(newCategoryAndLanguageCols)) {
        console.log('[略過] knowledge-language-column: 語言欄位已經注入過');
    } else {
        if (code.split(oldCategoryCol).length !== 2) {
            throw new Error('knowledge-language-column: 找不到唯一的知識庫 category 欄位錨點');
        }
        code = code.replace(oldCategoryCol, newCategoryAndLanguageCols);
        changed = true;
        console.log('[成功] knowledge-language-column: 已注入語言欄位');
    }

    // 2. 在工具列 (J2t) 的分類篩選後方注入語言篩選器
    const oldToolbarFilter = 'e.getColumn("category")&&Q.jsx(Q2t,{column:e.getColumn("category"),title:s("columns.category"),options:Array.from(new Set(e.getCoreRowModel().rows.map(e=>e.getValue("category")))).map(e=>({label:e,value:e}))}),';
    const newToolbarFilter = oldToolbarFilter + 'e.getColumn("language")&&Q.jsx(Q2t,{column:e.getColumn("language"),title:s("columns.language"),options:Array.from(new Set(e.getCoreRowModel().rows.map(e=>e.getValue("language")).filter(Boolean))).map(e=>({label:s(`languages.${e}`,{defaultValue:e}),value:e}))}),';

    if (code.includes(newToolbarFilter)) {
        console.log('[略過] knowledge-language-column: 工具列語言篩選器已經注入過');
    } else {
        if (code.split(oldToolbarFilter).length !== 2) {
            throw new Error('knowledge-language-column: 找不到唯一的工具列分類篩選器錨點');
        }
        code = code.replace(oldToolbarFilter, newToolbarFilter);
        changed = true;
        console.log('[成功] knowledge-language-column: 已注入工具列語言篩選器');
    }

    // 3. 在行動版卡片 (t4t) 中也顯示 language
    const oldMobileFields = 'mobilePrimaryField:"title",mobileGridFields:["category","show"]';
    const newMobileFields = 'mobilePrimaryField:"title",mobileGridFields:["category","language","show"]';

    if (code.includes(newMobileFields)) {
        console.log('[略過] knowledge-language-column: 行動版語言欄位已經注入過');
    } else if (code.split(oldMobileFields).length === 2) {
        code = code.replace(oldMobileFields, newMobileFields);
        changed = true;
        console.log('[成功] knowledge-language-column: 已更新行動版顯示欄位');
    }

    if (changed) {
        fs.writeFileSync(filePath, code, 'utf8');
    }

    // 4. 補齊各語系檔 knowledge.columns.language 翻譯
    const localesDir = path.join(root, 'locales');
    const localeSpecs = {
        'zh-CN': { anchor: '"category": "分类",', label: '语言' },
        'en-US': { anchor: '"category": "Category",', label: 'Language' },
        'ru-RU': { anchor: '"category": "Категория",', label: 'Язык' }
    };

    Object.entries(localeSpecs).forEach(([locale, { anchor, label }]) => {
        const localePath = path.join(localesDir, `${locale}.js`);
        let content = fs.readFileSync(localePath, 'utf8');
        const knowledgeIdx = content.indexOf('"knowledge": {');
        if (knowledgeIdx === -1) {
            throw new Error(`knowledge-language-column: ${locale} 找不到 knowledge 區塊`);
        }
        const columnsIdx = content.indexOf('"columns": {', knowledgeIdx);
        const columnsEndIdx = content.indexOf('},', columnsIdx);
        if (columnsIdx === -1 || columnsEndIdx === -1) {
            throw new Error(`knowledge-language-column: ${locale} 找不到 knowledge.columns 區塊`);
        }

        const block = content.slice(columnsIdx, columnsEndIdx);
        if (block.includes('"language":')) {
            console.log(`[略過] knowledge-language-column: ${locale} 已有 knowledge.columns.language 翻譯`);
            return;
        }
        if (block.split(anchor).length !== 2) {
            throw new Error(`knowledge-language-column: ${locale} 找不到唯一的 knowledge.columns.category 錨點`);
        }
        const updatedBlock = block.replace(anchor, `${anchor}\n      "language": "${label}",`);
        content = content.slice(0, columnsIdx) + updatedBlock + content.slice(columnsEndIdx);
        fs.writeFileSync(localePath, content, 'utf8');
        console.log(`[成功] knowledge-language-column: 已注入 ${locale} 翻譯`);
    });
};

if (require.main === module) module.exports();
