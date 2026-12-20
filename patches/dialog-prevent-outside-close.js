const fs = require('fs');
const path = require('path');

module.exports = function() {
    const root = path.join(__dirname, '..');
    const assetsDir = path.join(root, 'assets');
    const jsFile = fs.readdirSync(assetsDir).find(f => f.startsWith('index-') && f.endsWith('.js'));
    if (!jsFile) {
        throw new Error('dialog-prevent-outside-close: 找不到主程式 bundle');
    }
    const filePath = path.join(assetsDir, jsFile);
    let code = fs.readFileSync(filePath, 'utf8');
    let changed = false;

    const unsavedAlertDialog = (onDiscardExpr) =>
        `Q.jsx(iQt,{open:_uc,onOpenChange:_sc,children:Q.jsxs(sQt,{className:"sm:max-w-[425px]",children:[Q.jsxs(oQt,{children:[Q.jsx(lQt,{children:_kt("messages.unsavedConfirm","未保存的更改")}),Q.jsx(cQt,{children:_kt("messages.unsavedDescription","您有尚未保存的更改，确定要放弃并离开吗？")})]}),Q.jsxs(aQt,{children:[Q.jsx(uQt,{asChild:!0,children:Q.jsx(Lf,{variant:"outline",children:_kt("messages.continueEditing","继续编辑")})}),Q.jsx(dQt,{asChild:!0,children:Q.jsx(Lf,{variant:"destructive",onClick:()=>{_sc(!1),${onDiscardExpr}},children:_kt("messages.discardChanges","放弃更改")})})]})]})})`;

    // 1. 知識庫編輯／新增彈窗：阻止點擊外部空白處關閉；按取消／關閉按鈕／Esc 時，若有未儲存變更則跳出確認提醒
    const oldHeadRaw = 'function X2t({refreshData:e,dialogTrigger:t,type:n="add",defaultFormValues:i=Y2t}){const{t:r}=jy("knowledge"),[s,o]=H.useState(!1),a=Nv({resolver:Mv(Z2t),defaultValues:i,mode:"onChange",shouldFocusError:!0}),l=new d1t({html:!0});return H.useEffect(()=>{s&&i.id&&ND(i.id).then(({data:e})=>{a.reset(e)})},[i.id,a,s]),Q.jsxs(htt,{onOpenChange:o,open:s,children:[Q.jsx(gtt,{asChild:!0,children:t||Q.jsxs(Lf,{variant:"outline",size:"sm",className:"space-x-2",children:[Q.jsx(YXt,{icon:"ion:add"})," ",Q.jsx("div",{children:r("form.add")})]})}),Q.jsxs(ptt,{className:"max-w-4xl gap-0 overflow-hidden p-0 sm:rounded-2xl",children:[Q.jsxs(mtt,{className:"border-b bg-muted/20 px-6 pb-4 pt-6",children:[Q.jsx(_tt,{className:"font-mono text-lg tracking-tight",children:r("add"===n?"form.add":"form.edit")})';
    const oldHeadV1 = 'function X2t({refreshData:e,dialogTrigger:t,type:n="add",defaultFormValues:i=Y2t}){const{t:r}=jy("knowledge"),[s,o]=H.useState(!1),a=Nv({resolver:Mv(Z2t),defaultValues:i,mode:"onChange",shouldFocusError:!0}),l=new d1t({html:!0});return H.useEffect(()=>{s&&i.id&&ND(i.id).then(({data:e})=>{a.reset(e)})},[i.id,a,s]),Q.jsxs(htt,{onOpenChange:o,open:s,dismissible:!1,children:[Q.jsx(gtt,{asChild:!0,children:t||Q.jsxs(Lf,{variant:"outline",size:"sm",className:"space-x-2",children:[Q.jsx(YXt,{icon:"ion:add"})," ",Q.jsx("div",{children:r("form.add")})]})}),Q.jsxs(ptt,{className:"max-w-4xl gap-0 overflow-hidden p-0 sm:rounded-2xl",onPointerDownOutside:e=>e.preventDefault(),onInteractOutside:e=>e.preventDefault(),children:[Q.jsxs(mtt,{className:"border-b bg-muted/20 px-6 pb-4 pt-6",children:[Q.jsx(_tt,{className:"font-mono text-lg tracking-tight",children:r("add"===n?"form.add":"form.edit")})';
    const oldHeadV2 = 'function X2t({refreshData:e,dialogTrigger:t,type:n="add",defaultFormValues:i=Y2t}){const{t:r}=jy("knowledge"),[s,o]=H.useState(!1),[c,d]=H.useState(!1),a=Nv({resolver:Mv(Z2t),defaultValues:i,mode:"onChange",shouldFocusError:!0}),u=a.formState.isDirty,h=e=>{if(!e&&u)return void d(!0);e||a.reset(i),o(e)},l=new d1t({html:!0});return H.useEffect(()=>{s&&i.id&&ND(i.id).then(({data:e})=>{a.reset(e)})},[i.id,a,s]),Q.jsxs(Q.Fragment,{children:[Q.jsxs(htt,{onOpenChange:h,open:s,dismissible:!1,children:[Q.jsx(gtt,{asChild:!0,children:t||Q.jsxs(Lf,{variant:"outline",size:"sm",className:"space-x-2",children:[Q.jsx(YXt,{icon:"ion:add"})," ",Q.jsx("div",{children:r("form.add")})]})}),Q.jsxs(ptt,{className:"max-w-4xl gap-0 overflow-hidden p-0 sm:rounded-2xl",onPointerDownOutside:e=>e.preventDefault(),onInteractOutside:e=>e.preventDefault(),onEscapeKeyDown:e=>e.preventDefault(),children:[Q.jsxs(mtt,{className:"border-b bg-muted/20 px-6 pb-4 pt-6",children:[Q.jsx(_tt,{className:"font-mono text-lg tracking-tight",children:r("add"===n?"form.add":"form.edit")})';
    const newHead = 'function X2t({refreshData:e,dialogTrigger:t,type:n="add",defaultFormValues:i=Y2t}){const{t:r}=jy("knowledge"),[s,o]=H.useState(!1),[c,d]=H.useState(!1),a=Nv({resolver:Mv(Z2t),defaultValues:i,mode:"onChange",shouldFocusError:!0}),u=a.formState.isDirty,h=e=>{if(!e&&u)return void d(!0);e||a.reset(i),o(e)},l=new d1t({html:!0});return H.useEffect(()=>{s&&i.id&&ND(i.id).then(({data:e})=>{a.reset(e)})},[i.id,a,s]),Q.jsxs(Q.Fragment,{children:[Q.jsxs(htt,{onOpenChange:h,open:s,dismissible:!1,children:[Q.jsx(gtt,{asChild:!0,children:t||Q.jsxs(Lf,{variant:"outline",size:"sm",className:"space-x-2",children:[Q.jsx(YXt,{icon:"ion:add"})," ",Q.jsx("div",{children:r("form.add")})]})}),Q.jsxs(ptt,{className:"max-w-4xl gap-0 overflow-hidden p-0 sm:rounded-2xl",onPointerDownOutside:e=>e.preventDefault(),onInteractOutside:e=>e.preventDefault(),children:[Q.jsxs(mtt,{className:"border-b bg-muted/20 px-6 pb-4 pt-6",children:[Q.jsx(_tt,{className:"font-mono text-lg tracking-tight",children:r("add"===n?"form.add":"form.edit")})';

    const oldTail = 'Q.jsx(Lf,{type:"submit",className:"h-8 px-8 font-mono text-xs font-bold",onClick:()=>{a.handleSubmit(t=>{ED(t).then(({data:t})=>{t&&(a.reset(),gE.success(r("messages.operationSuccess")),o(!1),e())})})()},children:r("form.submit")})]})})]})]})]})}';
    const newTail = 'Q.jsx(Lf,{type:"submit",className:"h-8 px-8 font-mono text-xs font-bold",onClick:()=>{a.handleSubmit(t=>{ED(t).then(({data:t})=>{t&&(a.reset(),gE.success(r("messages.operationSuccess")),o(!1),e())})})()},children:r("form.submit")})]})})]})]})]}),Q.jsx(iQt,{open:c,onOpenChange:d,children:Q.jsxs(sQt,{className:"sm:max-w-[425px]",children:[Q.jsxs(oQt,{children:[Q.jsx(lQt,{children:r("messages.unsavedConfirm","未保存的更改")}),Q.jsx(cQt,{children:r("messages.unsavedDescription","您有尚未保存的更改，确定要放弃并离开吗？")})]}),Q.jsxs(aQt,{children:[Q.jsx(uQt,{asChild:!0,children:Q.jsx(Lf,{variant:"outline",children:r("messages.continueEditing","继续编辑")})}),Q.jsx(dQt,{asChild:!0,children:Q.jsx(Lf,{variant:"destructive",onClick:()=>{d(!1),a.reset(i),o(!1)},children:r("messages.discardChanges","放弃更改")})})]})]})})]})}'

    if (code.includes(newHead) && code.includes(newTail)) {
        console.log('[略過] dialog-prevent-outside-close: 知識庫彈窗防誤觸與未儲存提醒已經注入過');
    } else if (code.includes(oldHeadV2) && code.includes(newTail)) {
        if (code.split(oldHeadV2).length !== 2) {
            throw new Error('dialog-prevent-outside-close: 找不到唯一的 v2 知識庫編輯彈窗開頭錨點');
        }
        code = code.replace(oldHeadV2, newHead);
        changed = true;
        console.log('[成功] dialog-prevent-outside-close: 已更新知識庫彈窗為按 Esc 同步觸發未儲存提醒');
    } else {
        const matchedHead = code.includes(oldHeadV1) ? oldHeadV1 : oldHeadRaw;
        if (code.split(matchedHead).length !== 2) {
            throw new Error('dialog-prevent-outside-close: 找不到唯一的知識庫編輯彈窗開頭錨點');
        }
        if (code.split(oldTail).length !== 2) {
            throw new Error('dialog-prevent-outside-close: 找不到唯一的知識庫編輯彈窗結尾錨點');
        }
        code = code.replace(matchedHead, newHead).replace(oldTail, newTail);
        changed = true;
        console.log('[成功] dialog-prevent-outside-close: 已注入知識庫彈窗防誤觸與未儲存提醒');
    }

    // 2. 共用彈窗外殼 XXt：支援可選的 preventOutsideClose 屬性（不影響其他未開啟此選項的彈窗）
    const oldXxtSig = 'function XXt({title:e,description:t,children:n,onCancel:i,onSubmit:r,onConfirm:s,isSubmitting:o=!1,submitLabel:a,cancelLabel:l,submitIcon:c,isDestructive:d=!1,className:u,contentClassName:h,showFooter:g=!0,extraButtons:p})';
    const newXxtSig = 'function XXt({title:e,description:t,children:n,onCancel:i,onSubmit:r,onConfirm:s,isSubmitting:o=!1,submitLabel:a,cancelLabel:l,submitIcon:c,isDestructive:d=!1,className:u,contentClassName:h,showFooter:g=!0,extraButtons:p,preventOutsideClose:_po=!1})';
    const oldXxtPtt = 'Q.jsxs(ptt,{className:Im("flex max-h-[90vh] max-w-xl flex-col gap-0 overflow-hidden border-border/50 p-0 shadow-none sm:rounded-xl",u),children:[';
    const newXxtPtt = 'Q.jsxs(ptt,{className:Im("flex max-h-[90vh] max-w-xl flex-col gap-0 overflow-hidden border-border/50 p-0 shadow-none sm:rounded-xl",u),...(_po?{onPointerDownOutside:e=>e.preventDefault(),onInteractOutside:e=>e.preventDefault()}:{}),children:[';

    if (code.includes(newXxtSig) && code.includes(newXxtPtt)) {
        console.log('[略過] dialog-prevent-outside-close: 共用彈窗 XXt 已支援 preventOutsideClose');
    } else {
        if (code.split(oldXxtSig).length !== 2) {
            throw new Error('dialog-prevent-outside-close: 找不到唯一的 XXt 函式簽名錨點');
        }
        if (code.split(oldXxtPtt).length !== 2) {
            throw new Error('dialog-prevent-outside-close: 找不到唯一的 XXt ptt 錨點');
        }
        code = code.replace(oldXxtSig, newXxtSig).replace(oldXxtPtt, newXxtPtt);
        changed = true;
        console.log('[成功] dialog-prevent-outside-close: 已為共用彈窗 XXt 新增 preventOutsideClose 支援');
    }

    // 3. 套餐編輯／新增彈窗 (l6t)：阻止點擊外部關閉；按取消／關閉／Esc 時若有未儲存變更則跳出確認提醒
    const oldPlanHead = 'const m=()=>{t(!1),i(null),d.reset(s6t)};return Q.jsx(htt,{open:e,onOpenChange:m,children:Q.jsx(XXt,{title:c(n?"plan.form.edit_title":"plan.form.add_title"),isSubmitting:s,onCancel:m,onSubmit:';
    const newPlanHead = 'const{t:_kt}=jy("knowledge"),[_uc,_sc]=H.useState(!1),_id=d.formState.isDirty,m=()=>{t(!1),i(null),d.reset(s6t)},_hc=e=>{if(e)return void t(!0);if(_id)return void _sc(!0);m()};return Q.jsxs(Q.Fragment,{children:[Q.jsx(htt,{open:e,onOpenChange:_hc,dismissible:!1,children:Q.jsx(XXt,{title:c(n?"plan.form.edit_title":"plan.form.add_title"),isSubmitting:s,preventOutsideClose:!0,onCancel:()=>_hc(!1),onSubmit:';
    const oldPlanTail = 'Q.jsx(Xy,{className:"text-xs",children:c("plan.form.content.description")}),Q.jsx(Qy,{})]})})]})})})})}';
    const newPlanTail = `Q.jsx(Xy,{className:"text-xs",children:c("plan.form.content.description")}),Q.jsx(Qy,{})]})})]})})})}),${unsavedAlertDialog('m()')}]})}`;

    if (code.includes(newPlanHead) && code.includes(newPlanTail)) {
        console.log('[略過] dialog-prevent-outside-close: 套餐編輯彈窗防誤觸與未儲存提醒已經注入過');
    } else {
        if (code.split(oldPlanHead).length !== 2) {
            throw new Error('dialog-prevent-outside-close: 找不到唯一的套餐編輯彈窗開頭錨點');
        }
        if (code.split(oldPlanTail).length !== 2) {
            throw new Error('dialog-prevent-outside-close: 找不到唯一的套餐編輯彈窗結尾錨點');
        }
        code = code.replace(oldPlanHead, newPlanHead).replace(oldPlanTail, newPlanTail);
        changed = true;
        console.log('[成功] dialog-prevent-outside-close: 已注入套餐編輯彈窗防誤觸與未儲存提醒');
    }

    // 4. 節點編輯／新增彈窗 (v5t) 與協議表單初始化 (o5t)：
    //    - o5t 初始載入補齊 schema 預設值時不應標記 isDirty，避免剛打開編輯即誤判未儲存變更
    //    - v5t 阻止點擊外部關閉；按取消／關閉／Esc 時若有未儲存變更則跳出確認提醒
    const oldO5tSync = 'const i=()=>{s.current=!1,e.success&&JSON.stringify(t)!==JSON.stringify(n)&&r.current(n)};';
    const newO5tSync = 'const i=()=>{s.current=!1,e.success&&JSON.stringify(t)!==JSON.stringify(n)&&r.current(n,!1)};';
    if (code.includes(newO5tSync)) {
        console.log('[略過] dialog-prevent-outside-close: 節點協議表單初始化防誤標 dirty 已經注入過');
    } else {
        if (code.split(oldO5tSync).length !== 2) {
            throw new Error('dialog-prevent-outside-close: 找不到唯一的 o5t 初始化同步錨點');
        }
        code = code.replace(oldO5tSync, newO5tSync);
        changed = true;
        console.log('[成功] dialog-prevent-outside-close: 已修正節點協議表單初始化誤標 isDirty');
    }

    const oldServerHead = 'L=H.useCallback(e=>{l&&C.current.set(l,e),x.setValue("protocol_settings",e,{shouldDirty:!0,shouldTouch:!0,shouldValidate:!0})},[x,l]),D=()=>{s(!1),a(null),x.reset(i)};return Q.jsxs(htt,{open:r,onOpenChange:D,children:[Q.jsxs(Lf,{variant:"outline",size:"sm",className:"space-x-2",onClick:u,children:[Q.jsx(YXt,{icon:"ion:add"}),Q.jsx("div",{children:e("form.add_node")})]}),Q.jsxs(ptt,{className:"max-w-xl gap-0 overflow-hidden p-0 sm:rounded-2xl",children:[';
    const newServerHead = 'L=H.useCallback((e,t=!0)=>{l&&C.current.set(l,e),x.setValue("protocol_settings",e,{shouldDirty:t,shouldTouch:t,shouldValidate:!0})},[x,l]),{t:_kt}=jy("knowledge"),[_uc,_sc]=H.useState(!1),_id=x.formState.isDirty,D=()=>{s(!1),a(null),x.reset(i)},_hc=e=>{if(e)return void s(!0);if(_id)return void _sc(!0);D()};return Q.jsxs(Q.Fragment,{children:[Q.jsxs(htt,{open:r,onOpenChange:_hc,dismissible:!1,children:[Q.jsxs(Lf,{variant:"outline",size:"sm",className:"space-x-2",onClick:u,children:[Q.jsx(YXt,{icon:"ion:add"}),Q.jsx("div",{children:e("form.add_node")})]}),Q.jsxs(ptt,{className:"max-w-xl gap-0 overflow-hidden p-0 sm:rounded-2xl",onPointerDownOutside:e=>e.preventDefault(),onInteractOutside:e=>e.preventDefault(),children:[';
    const oldServerTail = 'Q.jsx(Lf,{type:"button",variant:"ghost",onClick:D,className:"h-8 px-4 font-mono text-xs font-bold",children:e("form.cancel")}),Q.jsx(Lf,{type:"button",onClick:async()=>{if(!l)return void gE.error(e("form.type.select_error"));const t=x.getValues(),n=parseFloat(t.transfer_enable_gb||"0"),i=n>0?Math.round(1024*n*1024*1024):0,{transfer_enable_gb:r,...s}=t;(await qL({...s,type:l,transfer_enable:i})).data&&(D(),gE.success(e("form.success")),h())},className:"h-8 bg-primary px-8 font-mono text-xs font-bold text-primary-foreground hover:bg-primary/90",children:e("form.submit")})]})]})]})]})]})}';
    const newServerTail = `Q.jsx(Lf,{type:"button",variant:"ghost",onClick:()=>_hc(!1),className:"h-8 px-4 font-mono text-xs font-bold",children:e("form.cancel")}),Q.jsx(Lf,{type:"button",onClick:async()=>{if(!l)return void gE.error(e("form.type.select_error"));const t=x.getValues(),n=parseFloat(t.transfer_enable_gb||"0"),i=n>0?Math.round(1024*n*1024*1024):0,{transfer_enable_gb:r,...s}=t;(await qL({...s,type:l,transfer_enable:i})).data&&(D(),gE.success(e("form.success")),h())},className:"h-8 bg-primary px-8 font-mono text-xs font-bold text-primary-foreground hover:bg-primary/90",children:e("form.submit")})]})]})]})]})]}),${unsavedAlertDialog('D()')}]})}`;

    if (code.includes(newServerHead) && code.includes(newServerTail)) {
        console.log('[略過] dialog-prevent-outside-close: 節點編輯彈窗防誤觸與未儲存提醒已經注入過');
    } else {
        if (code.split(oldServerHead).length !== 2) {
            throw new Error('dialog-prevent-outside-close: 找不到唯一的節點編輯彈窗開頭錨點');
        }
        if (code.split(oldServerTail).length !== 2) {
            throw new Error('dialog-prevent-outside-close: 找不到唯一的節點編輯彈窗結尾錨點');
        }
        code = code.replace(oldServerHead, newServerHead).replace(oldServerTail, newServerTail);
        changed = true;
        console.log('[成功] dialog-prevent-outside-close: 已注入節點編輯彈窗防誤觸與未儲存提醒');
    }

    // 5. 工單詳情／回覆彈窗 (b9t)：阻止點擊外部關閉；按關閉按鈕／Esc 時，若回覆框有未送出文字或待傳圖片則跳出確認提醒
    const oldTicketHead = 'z=void 0===t?Q.jsx(xtt,{variant:"outline",children:s("actions.view_ticket")}):t;return Q.jsxs(htt,{open:k,onOpenChange:N,children:[z?Q.jsx(gtt,{asChild:!0,children:z}):null,Q.jsxs(ptt,{className:"flex h-[90vh] max-w-6xl flex-col gap-0 overflow-hidden p-0",drawerClassName:"h-[92vh] max-h-[92vh] gap-0 overflow-hidden p-0",children:[';
    const newTicketHead = 'z=void 0===t?Q.jsx(xtt,{variant:"outline",children:s("actions.view_ticket")}):t;const{t:_kt}=jy("knowledge"),[_uc,_sc]=H.useState(!1),_id=g.trim().length>0||("undefined"!=typeof taFiles&&Array.isArray(taFiles)&&taFiles.length>0),_hc=e=>{if(e)return void N(!0);if(_id)return void _sc(!0);N(!1)};return Q.jsxs(Q.Fragment,{children:[Q.jsxs(htt,{open:k,onOpenChange:_hc,dismissible:!1,children:[z?Q.jsx(gtt,{asChild:!0,children:z}):null,Q.jsxs(ptt,{className:"flex h-[90vh] max-w-6xl flex-col gap-0 overflow-hidden p-0",drawerClassName:"h-[92vh] max-h-[92vh] gap-0 overflow-hidden p-0",onPointerDownOutside:e=>e.preventDefault(),onInteractOutside:e=>e.preventDefault(),children:[';
    const oldTicketTail = ']})]})]})]})]})}function y9t(';
    const newTicketTail = `]})]})]})]})]}),${unsavedAlertDialog('p(""),"function"==typeof clearTaFiles&&clearTaFiles(),N(!1)')}]})}function y9t(`;

    if (code.includes(newTicketHead) && code.includes(newTicketTail)) {
        console.log('[略過] dialog-prevent-outside-close: 工單回覆彈窗防誤觸與未儲存提醒已經注入過');
    } else {
        if (code.split(oldTicketHead).length !== 2) {
            throw new Error('dialog-prevent-outside-close: 找不到唯一的工單回覆彈窗開頭錨點');
        }
        if (code.split(oldTicketTail).length !== 2) {
            throw new Error('dialog-prevent-outside-close: 找不到唯一的工單回覆彈窗結尾錨點');
        }
        code = code.replace(oldTicketHead, newTicketHead).replace(oldTicketTail, newTicketTail);
        changed = true;
        console.log('[成功] dialog-prevent-outside-close: 已注入工單回覆彈窗防誤觸與未儲存提醒');
    }

    if (changed) {
        fs.writeFileSync(filePath, code, 'utf8');
    }

    // 6. 補齊各語系檔 knowledge.messages 未儲存提醒翻譯（供知識庫／節點／套餐／工單彈窗共用）
    const localeTranslations = {
        'zh-CN.js': {
            anchor: '"operationSuccess": "操作成功"',
            addition:
                '"operationSuccess": "操作成功",\n' +
                '      "unsavedConfirm": "未保存的更改",\n' +
                '      "unsavedDescription": "您有尚未保存的更改，确定要放弃并离开吗？",\n' +
                '      "continueEditing": "继续编辑",\n' +
                '      "discardChanges": "放弃更改"'
        },
        'en-US.js': {
            anchor: '"operationSuccess": "Operation Successful"',
            addition:
                '"operationSuccess": "Operation Successful",\n' +
                '      "unsavedConfirm": "Unsaved Changes",\n' +
                '      "unsavedDescription": "You have unsaved changes. Are you sure you want to discard them and leave?",\n' +
                '      "continueEditing": "Continue Editing",\n' +
                '      "discardChanges": "Discard Changes"'
        },
        'ru-RU.js': {
            anchor: '"operationSuccess": "Операция выполнена успешно"',
            addition:
                '"operationSuccess": "Операция выполнена успешно",\n' +
                '      "unsavedConfirm": "Несохраненные изменения",\n' +
                '      "unsavedDescription": "У вас есть несохраненные изменения. Вы уверены, что хотите отменить их и выйти?",\n' +
                '      "continueEditing": "Продолжить редактирование",\n' +
                '      "discardChanges": "Отменить изменения"'
        }
    };

    const localesDir = path.join(root, 'locales');
    for (const [locale, cfg] of Object.entries(localeTranslations)) {
        const localePath = path.join(localesDir, locale);
        if (!fs.existsSync(localePath)) continue;
        let content = fs.readFileSync(localePath, 'utf8');
        const knowledgeIdx = content.indexOf('"knowledge": {');
        if (knowledgeIdx === -1) {
            throw new Error(`dialog-prevent-outside-close: ${locale} 找不到 knowledge 區塊`);
        }
        const messagesIdx = content.indexOf('"messages": {', knowledgeIdx);
        if (messagesIdx === -1) {
            throw new Error(`dialog-prevent-outside-close: ${locale} 找不到 knowledge.messages 區塊`);
        }
        const messagesEndIdx = content.indexOf('}', messagesIdx);
        const messagesBlock = content.slice(messagesIdx, messagesEndIdx);
        if (messagesBlock.includes('"unsavedConfirm"')) {
            console.log(`[略過] dialog-prevent-outside-close: ${locale} 已有未儲存提醒翻譯`);
            continue;
        }
        if (messagesBlock.split(cfg.anchor).length !== 2) {
            throw new Error(`dialog-prevent-outside-close: ${locale} 找不到唯一的 knowledge.messages.operationSuccess 錨點`);
        }
        const updatedBlock = messagesBlock.replace(cfg.anchor, cfg.addition);
        content = content.slice(0, messagesIdx) + updatedBlock + content.slice(messagesEndIdx);
        fs.writeFileSync(localePath, content, 'utf8');
        console.log(`[成功] dialog-prevent-outside-close: 已注入 ${locale} 未儲存提醒翻譯`);
    }
};

if (require.main === module) module.exports();
