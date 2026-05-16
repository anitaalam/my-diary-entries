// ========== Rich Text Editor ==========
// A reusable editor modal with formatting toolbar, image upload, and font selection.

const Editor = {
  _modal: null,
  _editorArea: null,
  _callback: null,
  _mode: 'diary', // 'diary', 'food', or 'travel'
  _editingId: null,

  // ---- Initialize the editor (call once on page load) ----
  init() {
    this._createModal();
    this._bindKeyboard();
  },

  // ---- Open the editor ----
  open(mode, existingEntry, callback) {
    this._mode = mode;
    this._callback = callback;
    this._editingId = existingEntry?.id || null;

    // Show/hide mode-specific fields
    const modal = this._modal;
    modal.querySelector('.editor-field-emoji').style.display = (mode === 'food' || mode === 'travel') ? '' : 'none';
    modal.querySelector('.editor-field-location').style.display = (mode === 'food' || mode === 'travel') ? '' : 'none';
    modal.querySelector('.editor-field-rating').style.display = mode === 'food' ? '' : 'none';
    modal.querySelector('.editor-field-date').style.display = mode === 'diary' ? '' : 'none';
    modal.querySelector('.editor-field-password').style.display = existingEntry ? 'none' : '';

    // Set modal title
    const titleText = this._editingId ? 'Edit Entry' : 'New Entry';
    modal.querySelector('.editor-modal-title').textContent = titleText;

    // Populate fields if editing
    if (existingEntry) {
      modal.querySelector('#editor-title').value = existingEntry.title || '';
      modal.querySelector('#editor-date').value = existingEntry.date || '';
      modal.querySelector('#editor-emoji').value = existingEntry.emoji || '';
      modal.querySelector('#editor-location').value = existingEntry.location || '';
      modal.querySelector('#editor-rating').value = existingEntry.rating || 5;
      modal.querySelector('#editor-tags').value = (existingEntry.tags || []).join(', ');
      this._editorArea.innerHTML = existingEntry.body || '';
    } else {
      modal.querySelector('#editor-title').value = '';
      modal.querySelector('#editor-date').value = this._todayFormatted();
      modal.querySelector('#editor-emoji').value = mode === 'food' ? '🍽️' : mode === 'travel' ? '📍' : '';
      modal.querySelector('#editor-location').value = '';
      modal.querySelector('#editor-rating').value = 5;
      modal.querySelector('#editor-tags').value = '';
      modal.querySelector('#editor-password').value = '';
      this._editorArea.innerHTML = '<p>Start writing here...</p>';
    }

    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    modal.querySelector('#editor-title').focus();
  },

  // ---- Close the editor ----
  close() {
    this._modal.classList.remove('open');
    document.body.style.overflow = '';
    this._callback = null;
    this._editingId = null;
  },

  // ---- Save: gather data and call back ----
  _save() {
    const modal = this._modal;
    const title = modal.querySelector('#editor-title').value.trim();
    if (!title) {
      modal.querySelector('#editor-title').focus();
      modal.querySelector('#editor-title').classList.add('shake');
      setTimeout(() => modal.querySelector('#editor-title').classList.remove('shake'), 500);
      return;
    }

    const entry = {
      id: this._editingId || undefined,
      title,
      body: this._editorArea.innerHTML,
      tags: modal.querySelector('#editor-tags').value.split(',').map(t => t.trim()).filter(Boolean),
    };

    if (this._mode === 'diary') {
      entry.date = modal.querySelector('#editor-date').value || this._todayFormatted();
    }
    if (this._mode === 'food' || this._mode === 'travel') {
      entry.emoji = modal.querySelector('#editor-emoji').value || '📝';
      entry.location = modal.querySelector('#editor-location').value;
    }
    if (this._mode === 'food') {
      entry.rating = parseInt(modal.querySelector('#editor-rating').value) || 5;
    }

    // Hash and attach password for new entries
    const pw = modal.querySelector('#editor-password').value;
    if (pw && !this._editingId) {
      entry.passwordHash = this._hashPassword(pw);
    }

    if (this._callback) this._callback(entry);
    this.close();
  },

  // ---- Formatting commands ----
  _exec(command, value) {
    document.execCommand(command, false, value || null);
    this._editorArea.focus();
  },

  _insertLink() {
    const url = prompt('Enter URL:');
    if (url) this._exec('createLink', url);
  },

  _insertImage() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        this._exec('insertImage', ev.target.result);
      };
      reader.readAsDataURL(file);
    };
    input.click();
  },

  _changeFont(fontName) {
    this._exec('fontName', fontName);
  },

  _changeFontSize(size) {
    this._exec('fontSize', size);
  },

  _changeColor(color) {
    this._exec('foreColor', color);
  },

  _uploadFont() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.ttf,.otf,.woff,.woff2';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const fontName = file.name.replace(/\.(ttf|otf|woff2?)$/i, '').replace(/[^a-zA-Z0-9 ]/g, ' ').trim();
      const reader = new FileReader();
      reader.onload = (ev) => {
        const fontData = { name: fontName, dataUrl: ev.target.result };
        Storage.saveFont(fontData);
        this._refreshFontSelect();
        // Select the newly uploaded font
        const select = this._modal.querySelector('#editor-font-select');
        select.value = fontName;
        this._changeFont(fontName);
      };
      reader.readAsDataURL(file);
    };
    input.click();
  },

  _refreshFontSelect() {
    const select = this._modal.querySelector('#editor-font-select');
    // Remove custom font options (keep defaults)
    select.querySelectorAll('.custom-font-option').forEach(o => o.remove());
    // Add custom fonts
    const fonts = Storage.getFonts();
    if (fonts.length > 0) {
      const divider = document.createElement('option');
      divider.disabled = true;
      divider.textContent = '── Your Fonts ──';
      divider.className = 'custom-font-option';
      select.appendChild(divider);
      fonts.forEach(f => {
        const opt = document.createElement('option');
        opt.value = f.name;
        opt.textContent = f.name;
        opt.className = 'custom-font-option';
        select.appendChild(opt);
      });
    }
  },

  // ---- Helpers ----
  _todayFormatted() {
    return new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  },

  _bindKeyboard() {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this._modal.classList.contains('open')) {
        this.close();
      }
    });
  },

  // ---- Password hashing (simple hash for localStorage use) ----
  _hashPassword(pw) {
    let hash = 0;
    for (let i = 0; i < pw.length; i++) {
      const ch = pw.charCodeAt(i);
      hash = ((hash << 5) - hash) + ch;
      hash |= 0;
    }
    return 'h_' + Math.abs(hash).toString(36);
  },

  verifyPassword(entry, pw) {
    if (!entry.passwordHash) return true;
    return entry.passwordHash === this._hashPassword(pw);
  },

  // ---- Build the modal DOM ----
  _createModal() {
    const modal = document.createElement('div');
    modal.className = 'editor-modal';
    modal.innerHTML = `
      <div class="editor-modal-overlay" onclick="Editor.close()"></div>
      <div class="editor-modal-content">
        <div class="editor-modal-header">
          <h2 class="editor-modal-title">New Entry</h2>
          <button class="editor-close-btn" onclick="Editor.close()" aria-label="Close">&times;</button>
        </div>

        <div class="editor-fields">
          <div class="editor-field editor-field-date">
            <label for="editor-date">Date</label>
            <input type="text" id="editor-date" placeholder="May 16, 2026">
          </div>
          <div class="editor-field">
            <label for="editor-title">Title</label>
            <input type="text" id="editor-title" placeholder="Give your entry a title..." required>
          </div>
          <div class="editor-field editor-field-emoji">
            <label for="editor-emoji">Emoji Icon</label>
            <input type="text" id="editor-emoji" placeholder="🍕" maxlength="4">
          </div>
          <div class="editor-field editor-field-location">
            <label for="editor-location">Location</label>
            <input type="text" id="editor-location" placeholder="e.g. downtown, europe...">
          </div>
          <div class="editor-field editor-field-rating">
            <label for="editor-rating">Rating</label>
            <select id="editor-rating">
              <option value="5">★★★★★</option>
              <option value="4">★★★★☆</option>
              <option value="3">★★★☆☆</option>
              <option value="2">★★☆☆☆</option>
              <option value="1">★☆☆☆☆</option>
            </select>
          </div>
          <div class="editor-field">
            <label for="editor-tags">Tags <span class="label-hint">(comma separated)</span></label>
            <input type="text" id="editor-tags" placeholder="e.g. travel, food, happy">
          </div>
          <div class="editor-field editor-field-password">
            <label for="editor-password">Password <span class="label-hint">(to lock this entry)</span></label>
            <input type="password" id="editor-password" placeholder="Set a password for this entry">
          </div>
        </div>

        <div class="editor-toolbar">
          <div class="toolbar-group">
            <button type="button" onclick="Editor._exec('bold')" title="Bold (Ctrl+B)"><b>B</b></button>
            <button type="button" onclick="Editor._exec('italic')" title="Italic (Ctrl+I)"><i>I</i></button>
            <button type="button" onclick="Editor._exec('underline')" title="Underline (Ctrl+U)"><u>U</u></button>
            <button type="button" onclick="Editor._exec('strikeThrough')" title="Strikethrough"><s>S</s></button>
          </div>
          <div class="toolbar-divider"></div>
          <div class="toolbar-group">
            <button type="button" onclick="Editor._exec('formatBlock', '<h2>')" title="Heading">H</button>
            <button type="button" onclick="Editor._exec('formatBlock', '<h3>')" title="Subheading">H₂</button>
            <button type="button" onclick="Editor._exec('formatBlock', '<blockquote>')" title="Quote">❝</button>
          </div>
          <div class="toolbar-divider"></div>
          <div class="toolbar-group">
            <button type="button" onclick="Editor._exec('insertUnorderedList')" title="Bullet List">•≡</button>
            <button type="button" onclick="Editor._exec('insertOrderedList')" title="Numbered List">1.</button>
          </div>
          <div class="toolbar-divider"></div>
          <div class="toolbar-group">
            <button type="button" onclick="Editor._exec('justifyLeft')" title="Align Left">⫷</button>
            <button type="button" onclick="Editor._exec('justifyCenter')" title="Align Center">≡</button>
            <button type="button" onclick="Editor._exec('justifyRight')" title="Align Right">⫸</button>
          </div>
          <div class="toolbar-divider"></div>
          <div class="toolbar-group">
            <button type="button" onclick="Editor._insertLink()" title="Insert Link">🔗</button>
            <button type="button" onclick="Editor._insertImage()" title="Insert Image">🖼️</button>
          </div>
          <div class="toolbar-divider"></div>
          <div class="toolbar-group toolbar-group-select">
            <select id="editor-font-select" onchange="Editor._changeFont(this.value)" title="Font">
              <option value="Segoe UI, system-ui, sans-serif">Default</option>
              <option value="Georgia, serif">Georgia</option>
              <option value="Courier New, monospace">Courier New</option>
              <option value="Comic Sans MS, cursive">Comic Sans</option>
              <option value="Trebuchet MS, sans-serif">Trebuchet</option>
              <option value="Impact, sans-serif">Impact</option>
              <option value="Palatino, serif">Palatino</option>
            </select>
            <select onchange="Editor._changeFontSize(this.value); this.value=''" title="Font Size">
              <option value="" disabled selected>Size</option>
              <option value="1">Small</option>
              <option value="3">Normal</option>
              <option value="5">Large</option>
              <option value="7">Huge</option>
            </select>
            <input type="color" onchange="Editor._changeColor(this.value)" value="#303030" title="Text Color" class="toolbar-color">
          </div>
          <div class="toolbar-divider"></div>
          <div class="toolbar-group">
            <button type="button" onclick="Editor._uploadFont()" title="Upload a custom font" class="toolbar-upload-font">⬆ Font</button>
          </div>
        </div>

        <div class="editor-area" id="editor-area" contenteditable="true"></div>

        <div class="editor-modal-footer">
          <button class="btn btn-secondary" onclick="Editor.close()">Cancel</button>
          <button class="btn btn-primary" onclick="Editor._save()">Save Entry</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    this._modal = modal;
    this._editorArea = modal.querySelector('#editor-area');
  }
};
