import { StateManager } from 'src/StateManager';

/**
 * 把卡片标题里的「日期/时间行」拆出来。
 *
 * 卡片标题形如：
 *   正文内容
 *   @{2026-05-15} @@{10:30}
 *
 * 返回日期时间行本身，以及去掉该行后的正文。
 */
export function extractDateTime(titleRaw: string, stateManager: StateManager) {
  const dateTrigger = stateManager.getSetting('date-trigger') || '@';
  const timeTrigger = stateManager.getSetting('time-trigger') || '@@';
  const shouldLinkDate = stateManager.getSetting('link-date-to-daily-note');

  const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // 开启「链接到日记」后日期会被渲染成 [[wikilink]] 或 [text](link)
  const datePattern = shouldLinkDate
    ? '(?:\\[[^\\]]+\\]\\([^\\)]+\\)|\\[\\[[^\\]]+\\]\\])'
    : '{[^}]+}';
  const timePattern = '{[^}]+}';

  const regex = new RegExp(
    `^.*?${escapeRegExp(dateTrigger)}${datePattern}(?:\\s+${escapeRegExp(
      timeTrigger
    )}${timePattern})?.*?$`,
    'gm'
  );

  let dateTimeLine = '';
  const matches = titleRaw.match(regex);
  if (matches && matches.length > 0) {
    dateTimeLine = matches[matches.length - 1].trim();
  }

  const contentWithoutDateTime = titleRaw.replace(regex, '').trim();

  return { dateTimeLine, contentWithoutDateTime };
}
