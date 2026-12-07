import { Modal } from 'obsidian';
import { KanbanView } from 'src/KanbanView';
import { StateManager } from 'src/StateManager';

import { c } from '../helpers';
import { Item } from '../types';

/** 展示 html2canvas 生成的卡片图片，可一键复制到剪贴板 */
export class ShareImageModal extends Modal {
  private imageDataUrl: string | null = null;

  constructor(
    private view: KanbanView,
    private stateManager: StateManager,
    private item: Item,
    imageDataUrl: string
  ) {
    super(view.app);
    this.imageDataUrl = imageDataUrl;
  }

  onOpen() {
    const { contentEl, modalEl } = this;

    modalEl.addClass(c('share-image-modal'));
    modalEl.style.width = '90%';
    modalEl.style.maxWidth = '1200px';
    modalEl.style.maxHeight = '90vh';

    contentEl.empty();
    contentEl.style.padding = '20px';
    contentEl.style.display = 'flex';
    contentEl.style.flexDirection = 'column';
    contentEl.style.height = '100%';

    const buttonBar = contentEl.createDiv();
    buttonBar.style.display = 'flex';
    buttonBar.style.justifyContent = 'flex-end';
    buttonBar.style.gap = '10px';
    buttonBar.style.marginBottom = '20px';
    buttonBar.style.paddingBottom = '10px';
    buttonBar.style.borderBottom = '2px solid var(--background-modifier-border)';

    const copyButton = buttonBar.createEl('button');
    copyButton.textContent = '复制';
    copyButton.className = 'mod-cta';
    copyButton.style.marginRight = '10px';
    copyButton.onclick = async () => {
      if (!this.imageDataUrl) return;

      try {
        const blob = await (await fetch(this.imageDataUrl)).blob();

        if (navigator.clipboard && window.ClipboardItem) {
          await navigator.clipboard.write([
            new ClipboardItem({ [blob.type]: blob }),
          ]);
          copyButton.textContent = '已复制！';
          setTimeout(() => {
            copyButton.textContent = '复制';
          }, 2000);
        } else {
          copyButton.textContent = '请右键保存图片';
          setTimeout(() => {
            copyButton.textContent = '复制';
          }, 2000);
        }
      } catch (e) {
        console.error('复制图片失败:', e);
        copyButton.textContent = '复制失败';
        setTimeout(() => {
          copyButton.textContent = '复制';
        }, 2000);
      }
    };

    const closeButton = buttonBar.createEl('button');
    closeButton.textContent = '关闭';
    closeButton.onclick = () => {
      this.close();
    };

    const imageWrap = contentEl.createDiv();
    imageWrap.style.flex = '1';
    imageWrap.style.display = 'flex';
    imageWrap.style.justifyContent = 'center';
    imageWrap.style.alignItems = 'flex-start';
    imageWrap.style.overflow = 'auto';
    imageWrap.style.padding = '20px';

    if (this.imageDataUrl) {
      const img = imageWrap.createEl('img');
      img.src = this.imageDataUrl;
      img.style.maxWidth = '100%';
      img.style.height = 'auto';
      img.style.borderRadius = '8px';
      img.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
    }
  }

  onClose() {
    const { contentEl } = this;
    contentEl.empty();

    if (this.imageDataUrl) {
      URL.revokeObjectURL(this.imageDataUrl);
      this.imageDataUrl = null;
    }
  }
}
