const fs = require('fs');
const path = require('path');

const locales = {
    'zh-CN': {
        title: '本月流量',
        tooltip: '节点当月（自然月）流量使用情况，与仪表盘统计口径一致，每月1日自动重新统计',
        hint: '设置节点当月（自然月）流量上限（单位：GB），0 表示不限制，超限后当月自动暂停下发',
        reset: '此操作将归零该节点当月流量计数并解除超限停用状态，不影响仪表盘自然月流量统计。确定要继续吗？',
        batch: '确定要重置选中的 {{count}} 个节点的当月流量吗？此操作将归零节点当月计数并解除超限状态，不影响仪表盘自然月统计。',
        node: '节点',
        unknownNode: '历史汇总',
    },
    'en-US': {
        title: 'Monthly Traffic',
        tooltip: 'Current calendar-month node traffic usage, aligned with dashboard stats and reset automatically on the 1st of each month',
        hint: 'Set node calendar-month traffic limit (GB), 0 for unlimited. Node pauses delivery when exceeded',
        reset: "This resets the node's current-month traffic counter and lifts any limit pause without affecting dashboard monthly stats. Continue?",
        batch: 'Reset current-month traffic for {{count}} selected nodes? This lifts limit pauses without affecting dashboard monthly stats.',
        node: 'Node',
        unknownNode: 'Legacy Summary',
    },
    'ru-RU': {
        title: 'Трафик за месяц',
        tooltip: 'Трафик узла за текущий календарный месяц, как на панели управления. Подсчёт начинается заново первого числа каждого месяца',
        hint: 'Лимит трафика узла за календарный месяц (ГБ). 0 — без ограничения. При достижении лимита узел перестаёт выдаваться в подписках до конца месяца',
        reset: 'Трафик узла за текущий месяц будет обнулён, а ограничение снято. Это не повлияет на месячную статистику панели управления. Продолжить?',
        batch: 'Сбросить трафик за текущий месяц у выбранных узлов ({{count}})? Ограничения будут сняты. Месячная статистика панели управления сохранится.',
        node: 'Узел',
        unknownNode: 'Архивная сводка',
    },
};

function updateSection(source, keys, fields, depth = 1) {
    const [key, ...rest] = keys;
    const indent = '  '.repeat(depth);
    const section = new RegExp(`^(${indent}"${key}": \\{\n)([\\s\\S]*?)(^${indent}\\})`, 'gm');
    const matches = [...source.matchAll(section)];
    if (matches.length !== 1) {
        throw new Error('monthly-traffic-locales: missing or ambiguous section ' + keys.join('.'));
    }
    return source.replace(section, (_, open, body, close) => {
        if (rest.length) return open + updateSection(body, rest, fields, depth + 1) + close;

        const fieldIndent = '  '.repeat(depth + 1);
        for (const [name, value] of Object.entries(fields).reverse()) {
            const field = new RegExp(`^${fieldIndent}"${name}": "(?:[^"\\\\]|\\\\.)*"`, 'm');
            const line = fieldIndent + JSON.stringify(name) + ': ' + JSON.stringify(value);
            body = field.test(body) ? body.replace(field, () => line) : line + ',\n' + body;
        }
        return open + body + close;
    });
}

function patch() {
    for (const [locale, text] of Object.entries(locales)) {
        const file = path.join(__dirname, '..', 'locales', locale + '.js');
        const original = fs.readFileSync(file, 'utf8');
        let source = original;

        // This release lacks the single-reset and traffic-limit sections in Russian.
        if (locale === 'ru-RU') {
            if (!source.includes('        "reset_traffic": {\n')) {
                const anchor = '        "copy_success": "Скопировано успешно",';
                if (source.split(anchor).length !== 2) throw new Error('Russian server reset anchor changed');
                source = source.replace(anchor, '        "reset_traffic": {\n'
                    + '          "title": "Подтвердите сброс трафика",\n'
                    + '          "description": "",\n'
                    + '          "confirm": "Сбросить трафик"\n'
                    + '        },\n'
                    + '        "reset_traffic_success": "Трафик успешно сброшен",\n' + anchor);
            }
            if (!source.includes('      "traffic_limit": {\n')) {
                const anchor = '      "add_node": "Добавить узел",';
                if (source.split(anchor).length !== 2) throw new Error('Russian server form anchor changed');
                source = source.replace(anchor, '      "traffic_limit": {\n'
                    + '        "label": "Лимит трафика",\n'
                    + '        "placeholder": "0 — без ограничения",\n'
                    + '        "hint": "",\n'
                    + '        "error_numeric": "Введите число",\n'
                    + '        "error_gte_zero": "Лимит трафика должен быть не меньше нуля"\n'
                    + '      },\n' + anchor);
            }
        }

        source = updateSection(source, ['server', 'columns', 'traffic'], { title: text.title, tooltip: text.tooltip });
        source = updateSection(source, ['server', 'form', 'traffic_limit'], { hint: text.hint });
        source = updateSection(source, ['server', 'columns', 'actions_dropdown', 'reset_traffic'], { description: text.reset });
        source = updateSection(source, ['server', 'toolbar', 'batch_reset_traffic'], { description: text.batch });
        source = updateSection(source, ['traffic', 'trafficRecord'], { node: text.node, unknownNode: text.unknownNode });

        if (source !== original) fs.writeFileSync(file, source);
    }
}

module.exports = patch;
if (require.main === module) patch();
