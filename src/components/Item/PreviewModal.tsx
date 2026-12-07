import { Modal, setIcon } from 'obsidian';
import { render, unmountComponentAtNode } from 'preact/compat';
import { KanbanView } from 'src/KanbanView';
import { StateManager } from 'src/StateManager';
import { Path } from 'src/dnd/types';
import { getEntityFromPath } from 'src/dnd/util/data';

import { c } from '../helpers';
import { Item } from '../types';
import { ItemPreview } from './ItemPreview';

/** 卡片预览弹窗，右上角按钮在「只读 / 编辑」之间切换 */
export class PreviewModal extends Modal {
  private renderContainers: HTMLElement[] = [];
  private isEditMode = false;
  private editButtonEl: HTMLButtonElement | null = null;

  constructor(
    private view: KanbanView,
    private stateManager: StateManager,
    private item: Item,
    private path: Path
  ) {
    super(view.app);
  }

  onOpen() {
    const { contentEl, modalEl } = this;

    modalEl.addClass(c('preview-modal'));
    modalEl.style.width = '80%';
    modalEl.style.maxWidth = '900px';
    modalEl.style.maxHeight = '80vh';

    contentEl.empty();
    contentEl.style.overflowY = 'auto';
    contentEl.style.maxHeight = 'calc(80vh - 60px)';
    contentEl.style.padding = '20px';
    contentEl.style.userSelect = 'text';
    (contentEl.style as any).webkitUserSelect = 'text';

    this.createEditButton(modalEl);

    const container = contentEl.createDiv();
    this.renderContainers.push(container);

    const item = getEntityFromPath(this.stateManager.state, this.path) || this.item;

    render(
      <ItemPreview
        item={item}
        view={this.view}
        stateManager={this.stateManager}
        path={this.path}
      />,
      container
    );
  }

  onClose() {
    const { contentEl } = this;

    if (this.editButtonEl) {
      this.editButtonEl.remove();
      this.editButtonEl = null;
    }

    delete window.__kanbanPreviewToggle;

    this.renderContainers.forEach((container) => {
      unmountComponentAtNode(container);
    });
    this.renderContainers = [];

    contentEl.empty();
  }

  private createEditButton(modalEl: HTMLElement) {
    const closeButton = modalEl.querySelector('.modal-close-button');
    if (!closeButton || !closeButton.parentElement) return;

    const btn = document.createElement('button');
    btn.className = `clickable-icon ${c('preview-edit-button')}`;
    btn.style.cssText = `
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 13px;
      padding: 4px 10px;
      border-radius: 4px;
      cursor: pointer;
      margin-right: 8px;
      color: var(--text-muted);
      background: transparent;
      border: none;
    `;

    btn.addEventListener('click', () => {
      this.isEditMode = !this.isEditMode;
      this.updateEditButton();
      if (window.__kanbanPreviewToggle) window.__kanbanPreviewToggle();
    });

    closeButton.parentElement.insertBefore(btn, closeButton);
    this.editButtonEl = btn;
    this.updateEditButton();
  }

  private updateEditButton() {
    const btn = this.editButtonEl;
    if (!btn) return;

    if (this.isEditMode) {
      btn.innerHTML = '';
      btn.style.color = 'var(--interactive-accent)';
      const iconWrap = document.createElement('span');
      iconWrap.style.cssText = 'display: flex; align-items: center;';
      setIcon(iconWrap, 'lucide-pencil');
      btn.appendChild(iconWrap);
      btn.appendChild(document.createTextNode('编辑'));
    } else {
      btn.innerHTML = '';
      btn.style.color = 'var(--text-muted)';
      const iconWrap = document.createElement('span');
      iconWrap.style.cssText = 'display: flex; align-items: center;';
      setIcon(iconWrap, 'lucide-eye');
      btn.appendChild(iconWrap);
      btn.appendChild(document.createTextNode('只读'));
    }
  }
}
