import { EditorView } from '@codemirror/view';
import { moment } from 'obsidian';
import { Dispatch, StateUpdater, useContext, useRef } from 'preact/hooks';
import useOnclickOutside from 'react-cool-onclickoutside';
import { t } from 'src/lang/helpers';

import { MarkdownEditor, allowNewLine } from '../Editor/MarkdownEditor';
import { getDropAction } from '../Editor/helpers';
import { KanbanContext } from '../context';
import { c } from '../helpers';
import { EditState, EditingState, Item, isEditing } from '../types';

interface ItemFormProps {
  addItems: (items: Item[]) => void;
  editState: EditState;
  setEditState: Dispatch<StateUpdater<EditState>>;
  hideButton?: boolean;
}

export function ItemForm({ addItems, editState, setEditState, hideButton }: ItemFormProps) {
  const { stateManager } = useContext(KanbanContext);
  const editorRef = useRef<EditorView>();

  const clear = () => setEditState(EditingState.cancel);
  const clickOutsideRef = useOnclickOutside(clear, {
    ignoreClass: [c('ignore-click-outside'), 'mobile-toolbar', 'suggestion-container'],
  });

  const createItem = (title: string) => {
    const dateTrigger = stateManager.getSetting('date-trigger') || '@';
    const timeTrigger = stateManager.getSetting('time-trigger') || '@@';
    const dateFormat = stateManager.getSetting('date-format') || 'YYYY-MM-DD';
    const timeFormat = stateManager.getSetting('time-format') || 'HH:mm';
    const shouldLinkDate = stateManager.getSetting('link-date-to-daily-note');

    const now = moment();
    const dateStr = now.format(dateFormat);
    const timeStr = now.format(timeFormat);

    const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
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

    // 去掉输入里已有的日期时间行，再统一在末尾追加一行当前时间
    let content = title.trim();
    content = content.replace(regex, '').trim();
    content = content.replace(/\n{3,}/g, '\n\n');

    const dateTimeLine = `${dateTrigger}{${dateStr}} ${timeTrigger}{${timeStr}}`;
    const titleRaw = content ? `${content}\n${dateTimeLine}` : dateTimeLine;

    addItems([stateManager.getNewItem(titleRaw, ' ')]);
    const cm = editorRef.current;
    if (cm) {
      cm.dispatch({
        changes: {
          from: 0,
          to: cm.state.doc.length,
          insert: '',
        },
      });
    }
  };

  if (isEditing(editState)) {
    return (
      <div className={c('item-form')} ref={clickOutsideRef}>
        <div className={c('item-input-wrapper')}>
          <MarkdownEditor
            editorRef={editorRef}
            editState={{ x: 0, y: 0 }}
            className={c('item-input')}
            placeholder={t('Card title...')}
            onEnter={(cm, mod, shift) => {
              if (!allowNewLine(stateManager, mod, shift)) {
                createItem(cm.state.doc.toString());
                return true;
              }
            }}
            onSubmit={(cm) => {
              createItem(cm.state.doc.toString());
            }}
            onEscape={clear}
          />
        </div>
      </div>
    );
  }

  if (hideButton) return null;

  return (
    <div className={c('item-button-wrapper')}>
      <button
        className={c('new-item-button')}
        onClick={() => setEditState({ x: 0, y: 0 })}
        onDragOver={(e) => {
          if (getDropAction(stateManager, e.dataTransfer)) {
            setEditState({ x: 0, y: 0 });
          }
        }}
      >
        <span className={c('item-button-plus')}>+</span> {t('Add a card')}
      </button>
    </div>
  );
}
