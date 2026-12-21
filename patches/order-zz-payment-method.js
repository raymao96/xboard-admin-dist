const fs = require('fs');
const path = require('path');

module.exports = function() {
    const root = path.join(__dirname, '..');
    const assetsDir = path.join(root, 'assets');
    const jsFile = fs.readdirSync(assetsDir).find(f => f.startsWith('index-') && f.endsWith('.js'));
    if (!jsFile) throw new Error('order-zz-payment-method: 找不到主程式 bundle');
    const filePath = path.join(assetsDir, jsFile);
    let code = fs.readFileSync(filePath, 'utf8');
    let changed = false;

    // 1. 訂單列表新增「付款方式」欄位（置於「支付金額」與「訂單狀態」之間）
    const column = '{id:"payment_id",accessorFn:e=>e.callback_no==="manual_operation"?"__MANUAL__":e.payment_id!=null?String(e.payment_id):[1,3,4].includes(Number(e.status))&&Number(e.total_amount)<=0?"__FREE__":"__EMPTY__",header:({column:e})=>Q.jsx(eQt,{column:e,title:t("table.columns.paymentMethod")}),cell:({row:e})=>{const o=e.original;if(o.callback_no==="manual_operation")return Q.jsx(nKt,{variant:"outline",className:"whitespace-nowrap",children:t("table.columns.paymentManual")});if(o.payment?.name)return Q.jsx("span",{className:"block max-w-32 truncate text-sm sm:max-w-44",title:o.payment.name,children:o.payment.name});if(o.payment_id!=null){const d=`${t("table.columns.paymentDeleted")} (#${o.payment_id})`;return Q.jsx("span",{className:"block max-w-32 truncate text-sm text-muted-foreground sm:max-w-44",title:d,children:d})}if([1,3,4].includes(Number(o.status))&&Number(o.total_amount)<=0){const f=Number(o.balance_amount)>0?t("table.columns.paymentBalance"):t("table.columns.paymentFree");return Q.jsx(nKt,{variant:"secondary",className:"whitespace-nowrap",children:f})}return Q.jsx("span",{className:"text-muted-foreground",children:"-"})},enableSorting:!1},';
    const columnAnchor = 'enableSorting:!0,enableHiding:!1},{accessorKey:"status",header:({column:e})=>Q.jsxs("div",{className:"flex items-center gap-1",children:[Q.jsx(eQt,{column:e,title:t("table.columns.status")})';
    const columnExpected = 'enableSorting:!0,enableHiding:!1},' + column + '{accessorKey:"status",header:({column:e})=>Q.jsxs("div",{className:"flex items-center gap-1",children:[Q.jsx(eQt,{column:e,title:t("table.columns.status")})';

    if (!code.includes(columnExpected)) {
        if (code.split(columnAnchor).length !== 2) {
            throw new Error('order-zz-payment-method: 找不到唯一的訂單狀態欄位錨點');
        }
        code = code.replace(columnAnchor, columnExpected);
        changed = true;
    }

    // 2. 將後端回傳的 payment_options 掛載至 table 實例供工具列讀取（不更動 order-user-remarks-filter 的簽名錨點）
    const optionsAnchor = '});return Q.jsx(HGt,{table:m,toolbar:Q.jsx(_6t,';
    const optionsExpected = '});m._paymentOptions=g?.payment_options??[];return Q.jsx(HGt,{table:m,toolbar:Q.jsx(_6t,';

    if (!code.includes(optionsExpected)) {
        if (code.split(optionsAnchor).length !== 2) {
            throw new Error('order-zz-payment-method: 找不到唯一的訂單表格渲染錨點');
        }
        code = code.replace(optionsAnchor, optionsExpected);
        changed = true;
    }

    // 3. 在工具列「備註」篩選器後方注入「付款方式」篩選器
    const filterAnchor = ',e.getColumn("user_remarks")&&Q.jsx(g6t,{column:e.getColumn("user_remarks"),title:n("table.columns.userRemarks"),options:[...(Array.isArray(l)?l:[]).map(e=>({label:Array.from(String(e)).slice(0,5).join(""),value:String(e)})),{label:n("table.columns.noRemarks"),value:"__EMPTY__"}]})';
    const filterAddon = ',e.getColumn("payment_id")&&Q.jsx(g6t,{column:e.getColumn("payment_id"),title:n("table.columns.paymentMethod"),options:[...(Array.isArray(e._paymentOptions)?e._paymentOptions:[]).map(t=>({label:t.deleted?`${n("table.columns.paymentDeleted")} (${t.name})`:String(t.name),value:String(t.id)})),{label:n("table.columns.paymentManual"),value:"__MANUAL__"},{label:n("table.columns.paymentFree"),value:"__FREE__"},{label:n("table.columns.paymentEmpty"),value:"__EMPTY__"}]})';
    const filterExpected = filterAnchor + filterAddon;

    if (!code.includes(filterExpected)) {
        if (code.split(filterAnchor).length !== 2) {
            throw new Error('order-zz-payment-method: 找不到唯一的備註篩選器錨點');
        }
        code = code.replace(filterAnchor, filterExpected);
        changed = true;
    }

    if (changed) {
        fs.writeFileSync(filePath, code, 'utf8');
        console.log('[成功] order-zz-payment-method: 已注入付款方式欄位與篩選器');
    } else {
        console.log('[略過] order-zz-payment-method: 已經注入過');
    }

    // 4. 注入多語系翻譯
    const localesDir = path.join(root, 'locales');
    const locales = {
        'zh-CN': {
            anchor: '"tradeNo": "订单号",',
            entries: {
                paymentMethod: '付款方式',
                paymentManual: '手动开通',
                paymentBalance: '余额支付',
                paymentFree: '折抵 / 0元',
                paymentEmpty: '未选择',
                paymentDeleted: '已删除'
            }
        },
        'en-US': {
            anchor: '"tradeNo": "Order No.",',
            entries: {
                paymentMethod: 'Payment',
                paymentManual: 'Manual',
                paymentBalance: 'Balance',
                paymentFree: 'Credit / Free',
                paymentEmpty: 'Unselected',
                paymentDeleted: 'Deleted'
            }
        },
        'ru-RU': {
            anchor: '"tradeNo": "№ Заказа",',
            entries: {
                paymentMethod: 'Оплата',
                paymentManual: 'Вручную',
                paymentBalance: 'Баланс',
                paymentFree: 'Зачет / 0',
                paymentEmpty: 'Не выбрано',
                paymentDeleted: 'Удален'
            }
        }
    };

    Object.entries(locales).forEach(([locale, { anchor, entries }]) => {
        const localePath = path.join(localesDir, `${locale}.js`);
        let content = fs.readFileSync(localePath, 'utf8');
        let localeChanged = false;

        Object.entries(entries).forEach(([key, label]) => {
            const expectedLine = `"${key}": "${label}"`;
            if (content.includes(expectedLine)) {
                return;
            }
            const regex = new RegExp(`"${key}":\\s*"[^"]*"`);
            if (regex.test(content)) {
                content = content.replace(regex, expectedLine);
                localeChanged = true;
                return;
            }
            if (content.split(anchor).length !== 2) {
                throw new Error(`order-zz-payment-method: ${locale} 找不到唯一的訂單 tradeNo 錨點`);
            }
            content = content.replace(anchor, anchor + `\n        ${expectedLine},`);
            localeChanged = true;
        });

        if (localeChanged) {
            fs.writeFileSync(localePath, content, 'utf8');
            console.log(`[成功] order-zz-payment-method: 已更新 ${locale} 翻譯`);
        } else {
            console.log(`[略過] order-zz-payment-method: ${locale} 已有付款方式翻譯`);
        }
    });
};

if (require.main === module) module.exports();
