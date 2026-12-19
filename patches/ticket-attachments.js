const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

function replaceOnce(code, from, to, label) {
    if (code.split(from).length !== 2) {
        throw new Error(`ticket-attachments: 找不到唯一錨點: ${label}`);
    }
    return code.replace(from, to);
}

const STYLE_CSS = [
    '.ta-wrap{margin-top:0.25rem;white-space:normal;min-width:0;max-width:100%;}',
    '.ta-grid{display:grid;gap:0.5rem;min-width:0;max-width:100%;}',
    '.ta-grid-1{grid-template-columns:minmax(0,1fr);max-width:280px;}',
    '.ta-grid-2{grid-template-columns:repeat(2,minmax(0,1fr));}',
    '.ta-grid-3{grid-template-columns:repeat(3,minmax(0,1fr));}',
    '@media (max-width:640px){.ta-grid-3{grid-template-columns:repeat(2,minmax(0,1fr));}.ta-grid-2{grid-template-columns:minmax(0,1fr);}}',
    '.ta-card{display:flex;flex-direction:column;gap:0.25rem;min-width:0;max-width:100%;}',
    '.ta-thumb-btn{display:flex;align-items:center;justify-content:center;padding:0;border:1px solid rgba(128,128,128,0.28);border-color:color-mix(in srgb,currentColor 22%,transparent);border-radius:0.375rem;background:rgba(128,128,128,0.08);background:color-mix(in srgb,currentColor 6%,transparent);overflow:hidden;cursor:zoom-in;width:100%;}',
    '.ta-thumb-btn:hover .ta-thumb{opacity:0.9;}',
    '.ta-thumb-btn:focus-visible{outline:2px solid currentColor;outline-offset:2px;}',
    '.ta-thumb{display:block;max-height:12rem;max-width:100%;width:100%;height:auto;object-fit:contain;border-radius:0.375rem;cursor:zoom-in;transition:opacity 0.15s ease;}',
    '.ta-grid-2 .ta-thumb,.ta-grid-3 .ta-thumb{height:8.5rem;max-height:8.5rem;}',
    '.ta-meta{display:flex;align-items:center;justify-content:space-between;gap:0.375rem;min-width:0;font-size:11px;line-height:1.35;opacity:0.8;}',
    '.ta-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;flex:1 1 auto;}',
    '.ta-size{flex:0 0 auto;white-space:nowrap;font-variant-numeric:tabular-nums;}',
    '.ta-notice{display:flex;flex-direction:column;gap:0.2rem;padding:0.5rem 0.625rem;border-radius:0.375rem;border:1px dashed rgba(128,128,128,0.38);border-color:color-mix(in srgb,currentColor 30%,transparent);background:rgba(128,128,128,0.08);background:color-mix(in srgb,currentColor 8%,transparent);font-size:12px;line-height:1.4;min-width:0;max-width:100%;}',
    '.ta-notice-row{display:flex;align-items:center;gap:0.375rem;font-weight:500;}',
    '.ta-notice-name{font-size:11px;opacity:0.78;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.ta-notice-link{display:inline-flex;align-items:center;gap:0.25rem;font-size:11px;text-decoration:underline;opacity:0.9;margin-top:0.125rem;width:fit-content;}',
    '.ta-lb-overlay{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,0.82);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:1rem;pointer-events:auto;box-sizing:border-box;backdrop-filter:blur(2px);overflow-y:auto;}',
    '.ta-lb-dialog{display:flex;flex-direction:column;align-items:stretch;gap:0.5rem;width:fit-content;max-width:min(86vw,760px);min-width:0;margin:auto;pointer-events:auto;box-sizing:border-box;}',
    '.ta-lb-topbar{display:flex;align-items:center;justify-content:space-between;gap:0.75rem;width:100%;min-width:0;padding:0;color:#fff;pointer-events:auto;box-sizing:border-box;}',
    '.ta-lb-title{display:flex;align-items:baseline;gap:0.5rem;min-width:0;flex:1 1 auto;font-size:13px;font-weight:500;}',
    '.ta-lb-filename{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;}',
    '.ta-lb-filesize{font-size:11px;opacity:0.78;flex:0 0 auto;white-space:nowrap;}',
    '.ta-lb-actions{display:flex;align-items:center;gap:0.5rem;flex:0 0 auto;max-width:100%;}',
    '.ta-lb-btn{display:inline-flex;align-items:center;gap:0.375rem;height:2rem;padding:0 0.75rem;border-radius:0.375rem;border:1px solid rgba(255,255,255,0.28);background:rgba(24,24,27,0.72);color:#fff;font-size:12px;line-height:1;cursor:pointer;text-decoration:none;white-space:nowrap;box-sizing:border-box;transition:background 0.15s ease;}',
    '.ta-lb-btn:hover{background:rgba(39,39,42,0.92);}',
    '.ta-lb-btn-icon{width:2rem;padding:0;justify-content:center;}',
    '.ta-lb-stage{display:flex;align-items:center;justify-content:center;width:100%;max-width:100%;min-width:0;pointer-events:auto;}',
    '.ta-lb-img{display:block;max-width:min(80vw,720px);max-height:70vh;width:auto;height:auto;object-fit:contain;border-radius:0.5rem;box-shadow:0 20px 50px rgba(0,0,0,0.45);background:rgba(255,255,255,0.04);}',
    '.ta-lb-error{display:flex;flex-direction:column;align-items:center;gap:0.5rem;padding:1.5rem 2rem;max-width:100%;box-sizing:border-box;text-align:center;overflow-wrap:anywhere;border-radius:0.5rem;background:rgba(24,24,27,0.9);border:1px solid rgba(255,255,255,0.18);color:#f4f4f5;font-size:13px;}',
    '@media (max-width:640px){.ta-lb-overlay{padding:0.75rem;}.ta-lb-topbar{flex-wrap:wrap;gap:0.5rem;}.ta-lb-title{flex:1 1 0;min-width:4.5rem;}.ta-lb-actions{margin-left:auto;max-width:100%;flex-wrap:wrap;}}',
    '.ta-pending-wrap{margin-bottom:0.625rem;display:flex;flex-direction:column;gap:0.375rem;}',
    '.ta-pending-summary{display:flex;align-items:center;justify-content:space-between;gap:0.5rem;font-size:11px;line-height:1.35;color:hsl(var(--muted-foreground));font-variant-numeric:tabular-nums;}',
    '.ta-pending-list{display:flex;flex-wrap:wrap;gap:0.5rem;}',
    '.ta-pending-item{position:relative;display:flex;align-items:center;gap:0.5rem;min-width:0;max-width:100%;width:14rem;padding:0.375rem;padding-right:1.75rem;border-radius:0.5rem;border:1px solid hsl(var(--border));background:color-mix(in srgb,currentColor 4%,transparent);box-sizing:border-box;}',
    '@media (max-width:640px){.ta-pending-item{width:100%;}}',
    '.ta-pending-thumb{width:2.75rem;height:2.75rem;flex:0 0 2.75rem;border-radius:0.375rem;object-fit:cover;border:1px solid hsl(var(--border));background:rgba(128,128,128,0.08);display:flex;align-items:center;justify-content:center;overflow:hidden;}',
    '.ta-pending-thumb img{width:100%;height:100%;object-fit:cover;display:block;}',
    '.ta-pending-info{display:flex;flex-direction:column;gap:0.125rem;min-width:0;flex:1 1 auto;}',
    '.ta-pending-name{font-size:12px;font-weight:500;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.ta-pending-size{font-size:11px;line-height:1.2;color:hsl(var(--muted-foreground));font-variant-numeric:tabular-nums;}',
    '.ta-pending-remove{position:absolute;top:0.25rem;right:0.25rem;display:inline-flex;align-items:center;justify-content:center;width:1.25rem;height:1.25rem;padding:0;border-radius:9999px;border:1px solid hsl(var(--border));background:hsl(var(--background));color:hsl(var(--muted-foreground));cursor:pointer;transition:color 0.15s ease,border-color 0.15s ease,background 0.15s ease;}',
    '.ta-pending-remove:hover:not(:disabled){color:hsl(var(--destructive));border-color:hsl(var(--destructive));}',
    '.ta-pending-remove:disabled{opacity:0.5;cursor:not-allowed;}',
    '.ta-upload-btn{flex-shrink:0;gap:0.375rem;white-space:nowrap;}',
    '.ta-upload-count{font-size:11px;opacity:0.8;font-variant-numeric:tabular-nums;}',
    '.ta-upload-hint{margin-top:0.375rem;font-size:11px;line-height:1.35;color:hsl(var(--muted-foreground));}'
].join('');

function buildRuntimeCode() {
    const cssLiteral = JSON.stringify(STYLE_CSS);
    return (
        'const __taMaxFiles=3;' +
        'const __taMaxTotalBytes=10485760;' +
        'const __taAllowedMimes=["image/jpeg","image/png"];' +
        'const __taAllowedExts=[".jpg",".jpeg",".png"];' +
        'function __taInjectStyle(){' +
        'if(typeof document==="undefined")return;' +
        'let s=document.getElementById("ticket-attachments-style");' +
        'if(!s){s=document.createElement("style");s.id="ticket-attachments-style";document.head.appendChild(s);}' +
        'if(s.textContent!==' + cssLiteral + ')s.textContent=' + cssLiteral + ';' +
        '}' +
        'function __taFormatSize(bytes){' +
        'const n=Number(bytes);if(!Number.isFinite(n)||n<=0)return"";' +
        'if(n<1024)return n+" B";' +
        'if(n<1048576)return(n/1024).toFixed(n<10240?1:0)+" KB";' +
        'if(n<1073741824)return(n/1048576).toFixed(1)+" MB";' +
        'return(n/1073741824).toFixed(2)+" GB";' +
        '}' +
        'function __taSafeUrl(url){' +
        'if(typeof url!=="string")return"";const u=url.trim();if(!u)return"";' +
        'if(u.startsWith("/")&&!u.startsWith("//"))return u;' +
        'if(/^https?:\\/\\//i.test(u)||/^data:image\\//i.test(u))return u;' +
        'return"";' +
        '}' +
        'function __taIsAllowedImageFile(file){' +
        'if(!file)return!1;' +
        'const type=String(file.type||"").toLowerCase().trim();' +
        'const name=String(file.name||"").toLowerCase().trim();' +
        'const extMatch=name.match(/(\\.[a-z0-9]+)$/);' +
        'const ext=extMatch?extMatch[1]:"";' +
        'if(!type&&!ext)return!1;' +
        'if(type&&__taAllowedMimes.indexOf(type)===-1)return!1;' +
        'if(ext&&__taAllowedExts.indexOf(ext)===-1)return!1;' +
        'return!0;' +
        '}' +
        'function __taNormalizeFileName(file,seq){' +
        'const raw=String(file?.name||"").trim();' +
        'if(raw)return raw;' +
        'const type=String(file?.type||"").toLowerCase();' +
        'const ext=type==="image/jpeg"?".jpg":".png";' +
        'return"pasted-image-"+Date.now()+"-"+seq+ext;' +
        '}' +
        'function __taRevokeItems(items){' +
        'if(!Array.isArray(items))return;' +
        'items.forEach(it=>{if(it&&it.previewUrl){try{URL.revokeObjectURL(it.previewUrl);}catch{}}});' +
        '}' +
        'function TicketPendingAttachments({items:items,disabled:disabled,onRemove:onRemove,labels:labels}){' +
        'const[broken,setBroken]=H.useState({});' +
        'H.useEffect(()=>{__taInjectStyle();},[]);' +
        'if(!Array.isArray(items)||0===items.length)return null;' +
        'const totalBytes=items.reduce((sum,it)=>sum+(Number(it?.size)||0),0);' +
        'const summary=labels.selectedSummary(items.length,__taFormatSize(totalBytes)||"0 B");' +
        'return Q.jsxs("div",{className:"ta-pending-wrap","data-ticket-pending-attachments":"true",children:[' +
        'Q.jsx("div",{className:"ta-pending-summary",children:Q.jsx("span",{children:summary})}),' +
        'Q.jsx("div",{className:"ta-pending-list",children:items.map(item=>{' +
        'const sizeText=__taFormatSize(item.size)||"0 B";' +
        'const showFallback=!item.previewUrl||Boolean(broken[item.key]);' +
        'return Q.jsxs("div",{className:"ta-pending-item","data-ticket-pending-item":"true",children:[' +
        'Q.jsx("div",{className:"ta-pending-thumb",children:showFallback?Q.jsx(Yat,{className:"h-4 w-4 text-muted-foreground"}):Q.jsx("img",{src:item.previewUrl,alt:item.name,onError:()=>setBroken(prev=>({...prev,[item.key]:!0}))})}),' +
        'Q.jsxs("div",{className:"ta-pending-info",children:[' +
        'Q.jsx("span",{className:"ta-pending-name",title:item.name,children:item.name}),' +
        'Q.jsx("span",{className:"ta-pending-size",children:sizeText})' +
        ']}),' +
        'Q.jsx("button",{type:"button",className:"ta-pending-remove","data-ticket-pending-remove":"true",disabled:disabled,"aria-label":labels.remove+" "+item.name,title:labels.remove,onClick:()=>onRemove(item.key),children:Q.jsx(Flt,{className:"h-3 w-3"})})' +
        ']},item.key);' +
        '})})' +
        ']});' +
        '}' +
        'function TicketAttachmentLightbox({item:item,onClose:onClose,labels:labels}){' +
        'const overlayRef=H.useRef(null);' +
        'const[imgErr,setImgErr]=H.useState(!1);' +
        'const safeUrl=__taSafeUrl(item?.url);' +
        'H.useEffect(()=>{__taInjectStyle();const el=overlayRef.current;' +
        'const stop=ev=>{ev.stopPropagation();};' +
        'const onKey=ev=>{if(ev.key==="Escape"){ev.preventDefault();ev.stopPropagation();ev.stopImmediatePropagation();onClose();}};' +
        'window.addEventListener("keydown",onKey,!0);' +
        'if(el){el.addEventListener("pointerdown",stop);el.addEventListener("mousedown",stop);el.addEventListener("touchstart",stop,{passive:!0});el.addEventListener("focusin",stop);}' +
        'return()=>{window.removeEventListener("keydown",onKey,!0);' +
        'if(el){el.removeEventListener("pointerdown",stop);el.removeEventListener("mousedown",stop);el.removeEventListener("touchstart",stop);el.removeEventListener("focusin",stop);}};' +
        '},[onClose]);' +
        'H.useEffect(()=>{setImgErr(!1);},[item?.id,item?.url]);' +
        'if(!item||typeof document==="undefined")return null;' +
        'const name=item.name||labels.unknownFile;' +
        'const sizeText=__taFormatSize(item.size);' +
        'return te.createPortal(Q.jsx("div",{ref:overlayRef,"data-ticket-lightbox":"true",role:"dialog","aria-modal":"true","aria-label":name,className:"ta-lb-overlay",onClick:ev=>{if(ev.target===ev.currentTarget)onClose();},children:' +
        'Q.jsxs("div",{className:"ta-lb-dialog",onClick:ev=>ev.stopPropagation(),children:[' +
        'Q.jsxs("div",{className:"ta-lb-topbar",children:[' +
        'Q.jsxs("div",{className:"ta-lb-title",title:name,children:[' +
        'Q.jsx("span",{className:"ta-lb-filename",children:name}),' +
        'sizeText?Q.jsx("span",{className:"ta-lb-filesize",children:sizeText}):null' +
        ']}),' +
        'Q.jsxs("div",{className:"ta-lb-actions",children:[' +
        'safeUrl?Q.jsxs("a",{href:safeUrl,target:"_blank",rel:"noopener noreferrer",className:"ta-lb-btn",children:[Q.jsx(Bat,{className:"h-3.5 w-3.5"}),Q.jsx("span",{children:labels.openOriginal})]}):null,' +
        'Q.jsx("button",{type:"button",className:"ta-lb-btn ta-lb-btn-icon","aria-label":labels.closePreview,title:labels.closePreview,onClick:onClose,children:Q.jsx(Flt,{className:"h-4 w-4"})})' +
        ']})' +
        ']}),' +
        'Q.jsx("div",{className:"ta-lb-stage",children:' +
        'imgErr||!safeUrl?Q.jsxs("div",{className:"ta-lb-error",children:[Q.jsx(Yat,{className:"h-6 w-6"}),Q.jsx("span",{children:labels.loadFailed}),Q.jsx("span",{className:"ta-lb-filesize",children:name})]}):' +
        'Q.jsx("img",{src:safeUrl,alt:name,className:"ta-lb-img",onError:()=>setImgErr(!0)})' +
        '})' +
        ']})' +
        '}),document.body);' +
        '}' +
        'function TicketMessageAttachments({attachments:attachments}){' +
        'const{t:t}=jy(["ticket","common"]);' +
        'const[failed,setFailed]=H.useState({});' +
        'const[active,setActive]=H.useState(null);' +
        'const closeLightbox=H.useCallback(()=>setActive(null),[]);' +
        'H.useEffect(()=>{__taInjectStyle();},[]);' +
        'if(!Array.isArray(attachments)||0===attachments.length)return null;' +
        'const labels={' +
        'expired:t("attachments.expired",{defaultValue:"附件已过期清理"}),' +
        'loadFailed:t("attachments.load_failed",{defaultValue:"图片加载失败"}),' +
        'openOriginal:t("attachments.open_original",{defaultValue:"新标签页打开原图"}),' +
        'closePreview:t("attachments.close_preview",{defaultValue:"关闭预览"}),' +
        'previewImage:t("attachments.preview_image",{defaultValue:"查看大图"}),' +
        'unknownFile:t("attachments.unknown_file",{defaultValue:"未命名附件"})' +
        '};' +
        'const count=attachments.length;' +
        'const gridCls="ta-grid "+(1===count?"ta-grid-1":2===count?"ta-grid-2":"ta-grid-3");' +
        'return Q.jsxs("div",{className:"ta-wrap","data-ticket-attachments":"true",children:[' +
        'Q.jsx("div",{className:gridCls,children:attachments.map((att,idx)=>{' +
        'const key=att?.id??(idx+"-"+(att?.name||"att"));' +
        'const name=att?.name||labels.unknownFile;' +
        'const sizeText=__taFormatSize(att?.size);' +
        'const safeUrl=__taSafeUrl(att?.url);' +
        'const isExpired=!0===att?.expired;' +
        'const isFailed=Boolean(failed[key]);' +
        'if(isExpired){' +
        'return Q.jsxs("div",{className:"ta-notice","data-ticket-attachment-expired":"true",children:[' +
        'Q.jsxs("div",{className:"ta-notice-row",children:[Q.jsx(Rat,{className:"h-3.5 w-3.5 shrink-0"}),Q.jsx("span",{children:labels.expired})]}),' +
        'Q.jsx("span",{className:"ta-notice-name",title:name,children:name+(sizeText?" · "+sizeText:"")})' +
        ']},key);' +
        '}' +
        'if(!safeUrl||isFailed){' +
        'return Q.jsxs("div",{className:"ta-notice","data-ticket-attachment-error":"true",children:[' +
        'Q.jsxs("div",{className:"ta-notice-row",children:[Q.jsx(Yat,{className:"h-3.5 w-3.5 shrink-0"}),Q.jsx("span",{children:labels.loadFailed})]}),' +
        'Q.jsx("span",{className:"ta-notice-name",title:name,children:name+(sizeText?" · "+sizeText:"")}),' +
        'safeUrl?Q.jsxs("a",{href:safeUrl,target:"_blank",rel:"noopener noreferrer",className:"ta-notice-link",children:[Q.jsx(Bat,{className:"h-3 w-3"}),Q.jsx("span",{children:labels.openOriginal})]}):null' +
        ']},key);' +
        '}' +
        'return Q.jsxs("div",{className:"ta-card","data-ticket-attachment-item":"true",children:[' +
        'Q.jsx("button",{type:"button",className:"ta-thumb-btn",title:labels.previewImage+" · "+name,"aria-label":labels.previewImage+" "+name,onClick:()=>setActive(att),children:' +
        'Q.jsx("img",{src:safeUrl,alt:name,loading:"lazy",className:"max-h-48 max-w-full rounded-md border object-contain cursor-zoom-in ta-thumb",onError:()=>setFailed(prev=>({...prev,[key]:!0}))})' +
        '}),' +
        'Q.jsxs("div",{className:"ta-meta",children:[' +
        'Q.jsx("span",{className:"ta-name",title:name,children:name}),' +
        'sizeText?Q.jsx("span",{className:"ta-size",children:sizeText}):null' +
        ']})' +
        ']},key);' +
        '})}),' +
        'active?Q.jsx(TicketAttachmentLightbox,{item:active,onClose:closeLightbox,labels:labels}):null' +
        ']});' +
        '}'
    );
}

const LOCALE_TRANSLATIONS = {
    'zh-CN': {
        expired: '附件已过期清理',
        load_failed: '图片加载失败',
        open_original: '新标签页打开原图',
        close_preview: '关闭预览',
        preview_image: '查看大图',
        unknown_file: '未命名附件',
        upload_button: '选择图片',
        upload_hint: '支持 JPG / JPEG / PNG，最多 3 张，合计 ≤ 10 MB，可直接粘贴截图',
        remove: '移除',
        selected_summary: '已选 {{count}}/{{max}} 张 · {{size}} / {{maxSize}}',
        invalid_type: '仅支持 JPG / JPEG / PNG 格式的图片',
        max_count: '最多只能上传 {{max}} 张图片',
        max_size: '图片总大小不能超过 {{maxSize}}',
        uploading: '上传中...'
    },
    'en-US': {
        expired: 'Attachment expired and cleaned up',
        load_failed: 'Failed to load image',
        open_original: 'Open original in new tab',
        close_preview: 'Close preview',
        preview_image: 'View full image',
        unknown_file: 'Untitled attachment',
        upload_button: 'Add images',
        upload_hint: 'JPG / JPEG / PNG only, up to 3 images, 10 MB total. Paste screenshots directly.',
        remove: 'Remove',
        selected_summary: '{{count}}/{{max}} selected · {{size}} / {{maxSize}}',
        invalid_type: 'Only JPG / JPEG / PNG images are supported',
        max_count: 'You can upload up to {{max}} images',
        max_size: 'Total image size cannot exceed {{maxSize}}',
        uploading: 'Uploading...'
    },
    'ru-RU': {
        expired: 'Вложение истекло и удалено',
        load_failed: 'Не удалось загрузить изображение',
        open_original: 'Открыть оригинал в новой вкладке',
        close_preview: 'Закрыть просмотр',
        preview_image: 'Увеличить изображение',
        unknown_file: 'Вложение без названия',
        upload_button: 'Добавить фото',
        upload_hint: 'Только JPG / JPEG / PNG, до 3 изображений, всего ≤ 10 МБ. Можно вставлять скриншоты.',
        remove: 'Удалить',
        selected_summary: 'Выбрано {{count}}/{{max}} · {{size}} / {{maxSize}}',
        invalid_type: 'Поддерживаются только изображения JPG / JPEG / PNG',
        max_count: 'Можно загрузить не более {{max}} изображений',
        max_size: 'Общий размер изображений не может превышать {{maxSize}}',
        uploading: 'Загрузка...'
    }
};

module.exports = function () {
    const root = path.join(__dirname, '..');
    const assetsDir = path.join(root, 'assets');
    const jsFile = fs.readdirSync(assetsDir).find(file => /^index-.*\.js$/.test(file));
    if (!jsFile) {
        throw new Error('ticket-attachments: 找不到主程式 bundle');
    }

    const jsPath = path.join(assetsDir, jsFile);
    let code = fs.readFileSync(jsPath, 'utf8');
    let modified = false;

    // 1. 修正 axios request interceptor：傳入 FormData 時移除預設 Content-Type（交由瀏覽器自動設定 multipart/form-data boundary）
    const interceptorOld = 'return e.headers["Content-Language"]=localStorage.getItem("i18nextLng")||"zh-CN",e';
    const interceptorNew =
        'return e.headers["Content-Language"]=localStorage.getItem("i18nextLng")||"zh-CN",' +
        'typeof FormData!=="undefined"&&e.data instanceof FormData&&e.headers&&(' +
        '"function"==typeof e.headers.delete?e.headers.delete("Content-Type"):(delete e.headers["Content-Type"],delete e.headers["content-type"]),' +
        '"function"==typeof e.headers.setContentType&&e.headers.setContentType(void 0)' +
        '),e';
    if (!code.includes(interceptorNew)) {
        code = replaceOnce(code, interceptorOld, interceptorNew, 'TL request interceptor FormData Content-Type');
        modified = true;
    }

    // 2. 注入 / 升級 ticket-attachments runtime 元件與樣式
    const runtime = buildRuntimeCode();
    if (!code.includes('function TicketMessageAttachments(')) {
        code = replaceOnce(code, 'function b9t(', runtime + 'function b9t(', 'b9t 元件定義');
        modified = true;
    } else if (!code.includes(runtime)) {
        const maxIdx = code.indexOf('const __taMaxFiles=');
        const startIdx = maxIdx !== -1 ? maxIdx : code.indexOf('function __taInjectStyle(){');
        const endIdx = code.indexOf('function b9t(');
        if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
            throw new Error('ticket-attachments: 無法定位既有 runtime 區塊');
        }
        code = code.slice(0, startIdx) + runtime + code.slice(endIdx);
        modified = true;
    }

    // 3. 確保訊息氣泡渲染支援純圖片與縮圖/燈箱（維持相容）
    const msgOld = 'Q.jsx("div",{className:"whitespace-pre-wrap break-words",children:e.message}),Q.jsx("div",{className:"text-right",children:Q.jsx("time",{className:"text-[10px] text-muted-foreground",children:SS(e.created_at)})})';
    const msgNew = 'e.message&&String(e.message).trim().length>0?Q.jsx("div",{className:"whitespace-pre-wrap break-words",children:e.message}):null,Q.jsx(TicketMessageAttachments,{attachments:e.attachments}),Q.jsx("div",{className:"text-right",children:Q.jsx("time",{className:"text-[10px] text-muted-foreground",children:SS(e.created_at)})})';
    if (!code.includes(msgNew)) {
        code = replaceOnce(code, msgOld, msgNew, '工單訊息氣泡渲染錨點');
        modified = true;
    }

    // 4. 在 b9t 加入待傳圖片狀態、預檢、Object URL 清理、貼上與檔案選擇處理函式
    const stateOld = 'H.useEffect(()=>{if(w(d),!k)return v(e),y(""),void p("");v(e)},[d,k,e]);';
    const stateNew =
        'const taInputRef=H.useRef(null),taFilesRef=H.useRef([]),taSeqRef=H.useRef(0),[taFiles,setTaFiles]=H.useState([]);' +
        'const taUploadLabels={' +
        'uploadButton:s("attachments.upload_button",{defaultValue:"选择图片"}),' +
        'uploadHint:s("attachments.upload_hint",{defaultValue:"支持 JPG / JPEG / PNG，最多 3 张，合计 ≤ 10 MB，可直接粘贴截图"}),' +
        'remove:s("attachments.remove",{defaultValue:"移除"}),' +
        'selectedSummary:(count,size)=>s("attachments.selected_summary",{count:count,max:__taMaxFiles,size:size,maxSize:"10 MB",defaultValue:"已选 {{count}}/{{max}} 张 · {{size}} / {{maxSize}}"}),' +
        'invalidType:s("attachments.invalid_type",{defaultValue:"仅支持 JPG / JPEG / PNG 格式的图片"}),' +
        'maxCount:s("attachments.max_count",{max:__taMaxFiles,defaultValue:"最多只能上传 {{max}} 张图片"}),' +
        'maxSize:s("attachments.max_size",{maxSize:"10 MB",defaultValue:"图片总大小不能超过 {{maxSize}}"}),' +
        'uploading:s("attachments.uploading",{defaultValue:"上传中..."})' +
        '};' +
        'const clearTaFiles=H.useCallback(()=>{if(taFilesRef.current.length>0){__taRevokeItems(taFilesRef.current);taFilesRef.current=[];setTaFiles([]);}if(taInputRef.current)taInputRef.current.value="";},[]);' +
        'const removeTaFile=H.useCallback(key=>{const prev=taFilesRef.current,removed=prev.filter(it=>it.key===key);if(0===removed.length)return;__taRevokeItems(removed);const next=prev.filter(it=>it.key!==key);taFilesRef.current=next;setTaFiles(next);},[]);' +
        'const addTaFiles=H.useCallback(rawList=>{const incoming=Array.from(rawList||[]).filter(Boolean);if(0===incoming.length)return;' +
        'const valid=[];let hasInvalid=!1;incoming.forEach(file=>{__taIsAllowedImageFile(file)?valid.push(file):hasInvalid=!0;});' +
        'if(hasInvalid)gE.error(taUploadLabels.invalidType);' +
        'if(0===valid.length)return;' +
        'const current=taFilesRef.current;' +
        'if(current.length+valid.length>__taMaxFiles){gE.error(taUploadLabels.maxCount);return;}' +
        'const curBytes=current.reduce((acc,it)=>acc+(Number(it.size)||0),0);' +
        'const addBytes=valid.reduce((acc,f)=>acc+(Number(f.size)||0),0);' +
        'if(curBytes+addBytes>__taMaxTotalBytes){gE.error(taUploadLabels.maxSize);return;}' +
        'const created=valid.map(file=>{const seq=++taSeqRef.current;const name=__taNormalizeFileName(file,seq);let previewUrl="";try{previewUrl=URL.createObjectURL(file);}catch{}return{key:Date.now()+"-"+seq+"-"+name,file:file,name:name,size:file.size||0,previewUrl:previewUrl};});' +
        'const next=current.concat(created);taFilesRef.current=next;setTaFiles(next);},[taUploadLabels.invalidType,taUploadLabels.maxCount,taUploadLabels.maxSize]);' +
        'const handleTaFileChange=ev=>{addTaFiles(ev.target.files);ev.target.value="";};' +
        'const handleTaPaste=ev=>{const cd=ev?.clipboardData;if(!cd)return;const pasted=[];let hasText=!1;' +
        'if(cd.items&&cd.items.length>0){for(let idx=0;idx<cd.items.length;idx++){const it=cd.items[idx];if("file"===it.kind){const f=it.getAsFile&&it.getAsFile();f&&pasted.push(f);}else"string"===it.kind&&"text/plain"===it.type&&(hasText=!0);}}' +
        'else if(cd.files&&cd.files.length>0){for(let idx=0;idx<cd.files.length;idx++)pasted.push(cd.files[idx]);}' +
        'const imgFiles=pasted.filter(f=>{const tp=String(f.type||"").toLowerCase(),nm=String(f.name||"").toLowerCase();return tp.startsWith("image/")||/\\.(jpe?g|png|gif|webp|bmp|svg)$/i.test(nm);});' +
        '0!==imgFiles.length&&(hasText||ev.preventDefault(),addTaFiles(imgFiles));};' +
        'H.useEffect(()=>{__taInjectStyle();return()=>{__taRevokeItems(taFilesRef.current);taFilesRef.current=[];};},[]);' +
        'H.useEffect(()=>{clearTaFiles();},[k,_,clearTaFiles]);' +
        stateOld;
    if (!code.includes('const taInputRef=H.useRef(null)')) {
        code = replaceOnce(code, stateOld, stateNew, 'b9t 上傳狀態與生命週期錨點');
        modified = true;
    }

    // 5. 調整送出邏輯：支援純圖片／文字＋圖片／純文字
    const sendOld = 'B=async()=>{const e=g.trim();if(e&&!m){f(!0);try{const r=await xT({id:_,message:e});if("fail"===r?.status){gE.error(r.message);return}p(""),await F(),requestAnimationFrame(()=>j()),setTimeout(()=>{c.current?.focus()},0)}finally{f(!1)}}}';
    const sendNew =
        'B=async()=>{const e=g.trim(),files=taFilesRef.current;if((e||files.length>0)&&!m){f(!0);try{' +
        'let payload;if(files.length>0){const fd=new FormData;fd.append("id",String(_)),fd.append("message",e),files.forEach(it=>fd.append("attachments[]",it.file,it.name)),payload=fd;}else payload={id:_,message:e};' +
        'const r=await xT(payload);if("fail"===r?.status){gE.error(r.message);return}p(""),clearTaFiles(),await F(),requestAnimationFrame(()=>j()),setTimeout(()=>{c.current?.focus()},0)}finally{f(!1)}}}';
    if (!code.includes('fd.append("attachments[]",it.file,it.name)')) {
        code = replaceOnce(code, sendOld, sendNew, 'b9t 送出邏輯錨點');
        modified = true;
    }

    // 6. 擴充 b9t 回覆輸入區 UI
    const inputOld =
        'Q.jsxs("div",{className:"border-t p-4",children:[V?Q.jsx("p",{className:"mb-2 text-xs text-muted-foreground",children:s("detail.input.closed_hint")}):null,Q.jsxs("div",{className:"flex flex-col gap-2 sm:flex-row sm:items-center",children:[Q.jsx(d9t,{ref:c,disabled:m,placeholder:s(V?"detail.input.closed_reply_placeholder":"detail.input.reply_placeholder"),className:"flex-1 resize-none rounded-lg border bg-background p-3 focus-visible:ring-1",value:g,onChange:e=>p(e.target.value),onKeyDown:e=>{"Enter"!==e.key||e.shiftKey||(e.preventDefault(),B())}}),Q.jsx(xtt,{className:"w-full sm:w-auto",disabled:m||!g.trim(),onClick:()=>{B()},children:s(m?"detail.input.sending":"detail.input.send")})]})]})';
    const inputNew =
        'Q.jsxs("div",{className:"border-t p-4",children:[' +
        'V?Q.jsx("p",{className:"mb-2 text-xs text-muted-foreground",children:s("detail.input.closed_hint")}):null,' +
        'Q.jsx(TicketPendingAttachments,{items:taFiles,disabled:m,onRemove:removeTaFile,labels:taUploadLabels}),' +
        'Q.jsx("input",{ref:taInputRef,type:"file",accept:".jpg,.jpeg,.png,image/jpeg,image/png",multiple:!0,disabled:m,className:"hidden","data-ticket-upload-input":"true",onChange:handleTaFileChange}),' +
        'Q.jsxs("div",{className:"flex flex-col gap-2 sm:flex-row sm:items-center",children:[' +
        'Q.jsxs(xtt,{type:"button",variant:"outline",disabled:m||taFiles.length>=__taMaxFiles,className:"w-full sm:w-auto ta-upload-btn","data-ticket-upload-btn":"true",title:taUploadLabels.uploadHint,onClick:()=>taInputRef.current?.click(),children:[' +
        'm&&taFiles.length>0?Q.jsx(elt,{className:"h-4 w-4 animate-spin"}):Q.jsx(Yat,{className:"h-4 w-4"}),' +
        'Q.jsx("span",{children:m&&taFiles.length>0?taUploadLabels.uploading:taUploadLabels.uploadButton}),' +
        'taFiles.length>0?Q.jsx("span",{className:"ta-upload-count",children:"("+taFiles.length+"/"+__taMaxFiles+")"}):null' +
        ']}),' +
        'Q.jsx(d9t,{ref:c,disabled:m,placeholder:s(V?"detail.input.closed_reply_placeholder":"detail.input.reply_placeholder"),className:"flex-1 resize-none rounded-lg border bg-background p-3 focus-visible:ring-1",value:g,onChange:e=>p(e.target.value),onPaste:handleTaPaste,onKeyDown:e=>{"Enter"!==e.key||e.shiftKey||(e.preventDefault(),B())}}),' +
        'Q.jsx(xtt,{className:"w-full sm:w-auto",disabled:m||(!g.trim()&&0===taFiles.length),onClick:()=>{B()},children:s(m?"detail.input.sending":"detail.input.send")})' +
        ']}),' +
        'Q.jsx("p",{className:"ta-upload-hint","data-ticket-upload-hint":"true",children:taUploadLabels.uploadHint})' +
        ']})';
    if (!code.includes('"data-ticket-upload-input":"true"')) {
        code = replaceOnce(code, inputOld, inputNew, 'b9t 回覆輸入區 UI 錨點');
        modified = true;
    }

    if (!modified) {
        console.log('[略過] ticket-attachments: bundle 已注入');
    } else {
        const check = spawnSync(process.execPath, ['--check', '--input-type=module'], {
            input: code,
            encoding: 'utf8'
        });
        if (check.status !== 0) {
            throw new Error(check.stderr || 'ticket-attachments: bundle 語法錯誤');
        }
        fs.writeFileSync(jsPath, code, 'utf8');
        console.log('[成功] ticket-attachments: 已注入工單圖片縮圖、燈箱預覽與圖片上傳 UI');
    }

    const localesDir = path.join(root, 'locales');
    for (const [locale, values] of Object.entries(LOCALE_TRANSLATIONS)) {
        const localePath = path.join(localesDir, `${locale}.js`);
        if (!fs.existsSync(localePath)) continue;
        let content = fs.readFileSync(localePath, 'utf8');
        const namespace = JSON.stringify(values, null, 2).replace(/\n/g, '\n    ');
        const blockText = `    "attachments": ${namespace},`;
        const re = /    "attachments": \{[\s\S]*?\n    \},/;
        const match = content.match(re);
        if (match && match[0] === blockText) {
            console.log(`[略過] ticket-attachments: ${locale} 翻譯已注入`);
            continue;
        }
        if (match) {
            content = replaceOnce(content, match[0], blockText, `${locale} attachments 更新`);
        } else {
            const anchor = '  "ticket": {';
            content = replaceOnce(content, anchor, `${anchor}\n${blockText}`, `${locale} ticket 錨點`);
        }
        fs.writeFileSync(localePath, content, 'utf8');
        console.log(`[成功] ticket-attachments: 已注入 ${locale} 翻譯`);
    }
};

if (require.main === module) module.exports();
