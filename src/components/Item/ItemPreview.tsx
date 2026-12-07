import { EditorView, ViewUpdate } from '@codemirror/view';
import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { KanbanView } from 'src/KanbanView';
import { StateManager } from 'src/StateManager';
import { Path } from 'src/dnd/types';
import { getBoardModifiers } from 'src/helpers/boardModifiers';
import { extractDateTime } from 'src/helpers/dateTime';

import { MarkdownEditor, allowNewLine } from '../Editor/MarkdownEditor';
import { MarkdownRenderer } from '../MarkdownRenderer/MarkdownRenderer';
import { KanbanContext } from '../context';
import { c } from '../helpers';
import { Item } from '../types';

declare global {
  interface Window {
    __kanbanPreviewToggle?: () => void;
  }
}

interface ItemPreviewDateProps {
  item: Item;
  stateManager: StateManager;
}

/** 预览弹窗里只读的日期 / 时间展示 */
export function ItemPreviewDate({ item, stateManager }: ItemPreviewDateProps) {
  const dateDisplayFormat = stateManager.getSetting('date-display-format');
  const timeFormat = stateManager.getSetting('time-format');
  const targetDate = item.data.metadata.time ?? item.data.metadata.date;

  if (!targetDate) return null;

  const hasDate = !!item.data.metadata.date;
  const hasTime = !!item.data.metadata.time;
  const dateDisplayStr = targetDate.format(dateDisplayFormat);
  const timeDisplayStr = hasTime ? targetDate.format(timeFormat) : null;

  return (
    <span className={c('item-metadata-date-wrapper') + ' ' + c('date')}>
      {hasDate && <span className={c('item-metadata-date')}>{dateDisplayStr}</span>}
      {hasDate && hasTime && ' '}
      {hasTime && <span className={c('item-metadata-time')}>{timeDisplayStr}</span>}
    </span>
  );
}

interface ItemPreviewProps {
  item: Item;
  view: KanbanView;
  stateManager: StateManager;
  path: Path;
}

/** 卡片预览内容区：只读渲染 / 编辑两种模式，由 PreviewModal 的按钮切换 */
export function ItemPreview({ item, view, stateManager, path }: ItemPreviewProps) {
  const [isEditMode, setIsEditMode] = useState(false);
  const boardModifiers = getBoardModifiers(view, stateManager);

  const { dateTimeLine, contentWithoutDateTime } = extractDateTime(
    item.data.titleRaw || item.data.title,
    stateManager
  );

  const hasDateTime = !!(item.data.metadata.date || item.data.metadata.time);

  const contentRef = useRef(contentWithoutDateTime);
  const dateTimeLineRef = useRef(dateTimeLine);

  const onChange = useCallback(
    (update: ViewUpdate) => {
      if (update.docChanged) {
        const newContent = update.state.doc.toString().trim();
        contentRef.current = newContent;

        const titleRaw = dateTimeLineRef.current
          ? `${newContent}\n${dateTimeLineRef.current}`.trim()
          : newContent;

        const updated = stateManager.updateItemContent(item, titleRaw);
        boardModifiers.updateItem(path, updated);
      }
    },
    [boardModifiers, path, stateManager, item]
  );

  const onEnter = useCallback(
    (cm: EditorView, mod: boolean, shift: boolean) => !allowNewLine(stateManager, mod, shift),
    [stateManager]
  );

  const onEscape = useCallback(() => {
    setIsEditMode(false);
    return true;
  }, []);

  useEffect(() => {
    window.__kanbanPreviewToggle = () => {
      setIsEditMode((v) => !v);
    };

    return () => {
      delete window.__kanbanPreviewToggle;
    };
  }, []);

  return (
    <KanbanContext.Provider
      value={{ filePath: view.file.path, stateManager, boardModifiers, view }}
    >
      <div
        className={c('preview-content-wrapper')}
        style={{ userSelect: 'text', WebkitUserSelect: 'text' }}
      >
        <div
          style={{
            padding: '15px',
            border: '1px solid var(--background-modifier-border)',
            borderRadius: '8px',
            backgroundColor: 'var(--background-secondary)',
          }}
        >
          {isEditMode ? (
            <div className={c('preview-edit-area')}>
              <MarkdownEditor
                className={c('preview-editor')}
                onEnter={onEnter}
                onEscape={onEscape}
                onSubmit={() => {
                  /* 预览里的编辑实时保存，无需提交 */
                }}
                value={contentRef.current}
                onChange={onChange}
              />
              {hasDateTime && (
                <div
                  className={c('item-content-separator')}
                  style={{
                    height: '1px',
                    background: 'var(--background-modifier-border)',
                    margin: '12px 0',
                  }}
                />
              )}
              {hasDateTime && (
                <div className={c('preview-datetime-section')} style={{ padding: '8px 0' }}>
                  <ItemPreviewDate item={item} stateManager={stateManager} />
                </div>
              )}
            </div>
          ) : (
            <div
              className={c('preview-readonly-area')}
              style={{ userSelect: 'text', WebkitUserSelect: 'text' }}
            >
              <div className={c('preview-item-content')}>
                <MarkdownRenderer
                  entityId={undefined}
                  className={c('preview-markdown')}
                  markdownString={contentWithoutDateTime}
                />
              </div>
              {hasDateTime && (
                <>
                  <div
                    className={c('preview-content-separator')}
                    style={{
                      height: '1px',
                      background: 'var(--background-modifier-border)',
                      margin: '12px 0',
                    }}
                  />
                  <div className={c('preview-datetime-section')} style={{ padding: '8px 0' }}>
                    <ItemPreviewDate item={item} stateManager={stateManager} />
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </KanbanContext.Provider>
  );
}
