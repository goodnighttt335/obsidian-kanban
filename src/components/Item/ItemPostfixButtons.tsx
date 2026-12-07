import Preact from 'preact/compat';
import { Path } from 'src/dnd/types';
import { BoardModifiers } from 'src/helpers/boardModifiers';

import { Icon } from '../Icon/Icon';
import { c } from '../helpers';
import { Item } from '../types';

interface ItemPostfixButtonProps {
  item: Item;
  path: Path;
  boardModifiers: BoardModifiers;
}

/** 卡片右上角的「预览卡片」按钮 */
export const ItemPreviewButton = Preact.memo(function ItemPreviewButton({
  item,
  path,
  boardModifiers,
}: ItemPostfixButtonProps) {
  return (
    <a
      data-ignore-drag={true}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        boardModifiers.previewItem(path);
      }}
      className={`${c('item-postfix-button')} clickable-icon`}
      aria-label="预览卡片"
    >
      <Icon name="lucide-eye" />{' '}
    </a>
  );
});

/** 卡片右上角的「复制内容」按钮（复制去掉日期时间行后的正文） */
export const ItemCopyButton = Preact.memo(function ItemCopyButton({
  item,
  path,
  boardModifiers,
}: ItemPostfixButtonProps) {
  return (
    <a
      data-ignore-drag={true}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        boardModifiers.copyItemContent(path);
      }}
      className={`${c('item-postfix-button')} clickable-icon`}
      aria-label="复制内容"
    >
      <Icon name="lucide-clipboard" />{' '}
    </a>
  );
});
