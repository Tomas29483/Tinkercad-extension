(() => {
  const defaultCategories = Object.fromEntries(
    globalThis.arduinoSuggestionCategories.map(category => [category.id, true])
  );
  const defaults = {
    language: "sk",
    descriptions: true,
    categories: defaultCategories,
    customSuggestions: []
  };
  let settings = defaults;
  let currentEditor = null;
  let activeSnippet = null;
  let matches = [];
  let selectedIndex = 0;
  let interactionVersion = 0;
  let popup;

  const readSettings = () => chrome.storage.local.get("settings").then(({ settings: saved }) => {
    settings = { ...defaults, ...(saved || {}) };
    settings.categories = { ...defaults.categories, ...(saved && saved.categories) };
    settings.customSuggestions = Array.isArray(settings.customSuggestions)
      ? settings.customSuggestions
      : [];
  });

  function createPopup() {
    popup = document.createElement("div");
    popup.id = "arduino-assist-list";
    popup.setAttribute("role", "listbox");
    popup.hidden = true;
    document.documentElement.append(popup);
  }

  function codeMirrorEditor(target) {
    const wrapper = target.closest(".CodeMirror");
    const instance = wrapper && wrapper.CodeMirror;
    if (!instance || typeof instance.getValue !== "function") return null;

    const value = instance.getValue();
    const cursor = instance.getCursor();
    const start = instance.indexFromPos(cursor);
    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    const completion = completionAt(value.slice(lineStart, start));
    const prefix = completion.prefix;
    const from = start - prefix.length;
    const coords = instance.cursorCoords(cursor, "window");

    return {
      identity: wrapper,
      value,
      start,
      end: start,
      from,
      prefix,
      memberObject: completion.memberObject,
      directive: completion.directive,
      inComment: isInComment(value, start),
      before: value.slice(0, start),
      rect: { left: coords.left, top: coords.top, bottom: coords.bottom },
      replace(insert, selectionStart, selectionEnd, prefixExtra) {
        const replacementFrom = from - (prefixExtra || 0);
        const fromPos = instance.posFromIndex(replacementFrom);
        const toPos = instance.posFromIndex(start);
        instance.replaceRange(insert, fromPos, toPos, "+arduino-assist");
        const begin = instance.posFromIndex(replacementFrom + selectionStart);
        const end = instance.posFromIndex(replacementFrom + selectionEnd);
        instance.setSelection(begin, end);
        instance.focus();
      },
      select(start, end) {
        instance.setSelection(instance.posFromIndex(start), instance.posFromIndex(end));
        instance.focus();
      }
    };
  }

  function textInputEditor(target) {
    if (!(target instanceof HTMLTextAreaElement) || !isCodeEditorElement(target)) return null;

    const value = target.value;
    const start = target.selectionStart;
    const end = target.selectionEnd;
    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    const completion = completionAt(value.slice(lineStart, start));
    const prefix = completion.prefix;
    const from = start - prefix.length;
    const rect = caretRect(target, start);
    return {
      identity: target,
      value,
      start,
      end,
      from,
      prefix,
      memberObject: completion.memberObject,
      directive: completion.directive,
      inComment: isInComment(value, start),
      before: value.slice(0, start),
      rect,
      replace(insert, selectionStart, selectionEnd, prefixExtra) {
        const replacementFrom = from - (prefixExtra || 0);
        target.setRangeText(insert, replacementFrom, end, "select");
        target.focus();
        target.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: insert }));
        const expectedValue = target.value;
        const restoreSelection = () => {
          if (!target.isConnected || document.activeElement !== target || target.value !== expectedValue) return;
          const safeStart = Math.min(replacementFrom + selectionStart, target.value.length);
          const safeEnd = Math.min(replacementFrom + selectionEnd, target.value.length);
          target.setSelectionRange(safeStart, safeEnd);
        };
        restoreSelection();
        deferSelectionRestore(restoreSelection);
      },
      select(selectionStart, selectionEnd) {
        target.setSelectionRange(selectionStart, selectionEnd);
        target.focus();
      }
    };
  }

  function contentEditableEditor(target) {
    const root = target.closest('[contenteditable="true"]');
    if (!root || !isCodeEditorElement(root)) return null;
    const selection = window.getSelection();
    if (!selection || !selection.rangeCount) return null;
    const range = selection.getRangeAt(0);
    if (!root.contains(range.startContainer)) return null;
    const beforeRange = range.cloneRange();
    beforeRange.selectNodeContents(root);
    beforeRange.setEnd(range.startContainer, range.startOffset);
    const endRange = range.cloneRange();
    endRange.selectNodeContents(root);
    endRange.setEnd(range.endContainer, range.endOffset);
    const value = root.textContent || "";
    const start = beforeRange.toString().length;
    const end = endRange.toString().length;
    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    const completion = completionAt(value.slice(lineStart, start));
    const prefix = completion.prefix;
    const from = start - prefix.length;
    const rect = range.getBoundingClientRect();

    return {
      identity: root,
      value,
      start,
      end,
      from,
      prefix,
      memberObject: completion.memberObject,
      directive: completion.directive,
      inComment: isInComment(value, start),
      before: value.slice(0, start),
      rect: { left: rect.left, top: rect.top, bottom: rect.bottom },
      replace(insert, selectionStart, selectionEnd, prefixExtra) {
        const replacement = document.createRange();
        const replacementFrom = from - (prefixExtra || 0);
        const fromPoint = textOffsetPoint(root, replacementFrom);
        const toPoint = textOffsetPoint(root, end);
        replacement.setStart(fromPoint.node, fromPoint.offset);
        replacement.setEnd(toPoint.node, toPoint.offset);
        replacement.deleteContents();
        const textNode = document.createTextNode(insert);
        replacement.insertNode(textNode);
        root.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: insert }));
        const expectedValue = root.textContent || "";
        const restoreSelection = () => {
          if (!root.isConnected || document.activeElement !== root || root.textContent !== expectedValue) return;
          root.focus();
          selectContentEditableRange(
            root,
            replacementFrom + (selectionStart === undefined ? insert.length : selectionStart),
            replacementFrom + (selectionEnd === undefined ? insert.length : selectionEnd)
          );
        };
        restoreSelection();
        deferSelectionRestore(restoreSelection);
      },
      select(selectionStart, selectionEnd) {
        const selection = window.getSelection();
        const startPoint = textOffsetPoint(root, selectionStart);
        const endPoint = textOffsetPoint(root, selectionEnd);
        const selected = document.createRange();
        selected.setStart(startPoint.node, startPoint.offset);
        selected.setEnd(endPoint.node, endPoint.offset);
        selection.removeAllRanges();
        selection.addRange(selected);
        root.focus();
      }
    };
  }

  function textOffsetPoint(root, offset) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (offset < node.textContent.length) return { node, offset };
      offset -= node.textContent.length;
    }
    return { node: root, offset: root.childNodes.length };
  }

  function deferSelectionRestore(restore) {
    const version = interactionVersion;
    let frames = 0;
    const attempt = () => {
      if (version !== interactionVersion) return;
      restore();
      frames += 1;
      if (frames < 2) requestAnimationFrame(attempt);
    };
    requestAnimationFrame(attempt);
  }

  function selectContentEditableRange(root, start, end) {
    const selection = window.getSelection();
    const selected = document.createRange();
    const startPoint = textOffsetPoint(root, Math.min(start, root.textContent.length));
    const endPoint = textOffsetPoint(root, Math.min(end, root.textContent.length));
    selected.setStart(startPoint.node, startPoint.offset);
    selected.setEnd(endPoint.node, endPoint.offset);
    selection.removeAllRanges();
    selection.addRange(selected);
  }

  function completionAt(beforeCursor) {
    const memberMatch = beforeCursor.match(/([A-Za-z_$][\w$]*)\.([A-Za-z_$][\w$]*)?$/);
    if (memberMatch) {
      return { memberObject: memberMatch[1], prefix: memberMatch[2] || "", directive: false };
    }
    const prefixMatch = beforeCursor.match(/[A-Za-z_$][\w$]*$/);
    return {
      memberObject: "",
      prefix: prefixMatch ? prefixMatch[0] : "",
      directive: /^\s*#/.test(beforeCursor)
    };
  }

  function isCodeEditorElement(element) {
    return !!element.closest(
      ".CodeMirror, .cm-content, .cm-editor, .monaco-editor, [data-language='cpp'], [data-mode='cpp'], [data-editor='code']"
    );
  }

  function isInComment(source, cursor) {
    let mode = "code";
    let quote = "";

    for (let index = 0; index < cursor; index += 1) {
      const character = source[index];
      const next = source[index + 1];

      if (mode === "line-comment") {
        if (character === "\n" || character === "\r") mode = "code";
        else continue;
      } else if (mode === "block-comment") {
        if (character === "*" && next === "/") {
          mode = "code";
          index += 1;
        }
        continue;
      } else if (mode === "string") {
        if (character === "\\") index += 1;
        else if (character === quote) mode = "code";
        continue;
      }

      const rawString = source.slice(index).match(/^(?:u8|u|U|L)?R"([^ ()\\\t\r\n]{0,16})\(/);
      if (rawString) {
        const terminator = `)${rawString[1]}"`;
        const end = source.indexOf(terminator, index + rawString[0].length);
        if (end < 0 || end >= cursor) return false;
        index = end + terminator.length - 1;
        continue;
      }

      if (character === "/" && next === "/") {
        mode = "line-comment";
        index += 1;
      } else if (character === "/" && next === "*") {
        mode = "block-comment";
        index += 1;
      } else if (character === "\"" || character === "'") {
        mode = "string";
        quote = character;
      }
    }

    return mode === "line-comment" || mode === "block-comment";
  }

  function getEditor(target) {
    return codeMirrorEditor(target) || textInputEditor(target) || contentEditableEditor(target);
  }

  function caretRect(element, position) {
    const style = window.getComputedStyle(element);
    const box = element.getBoundingClientRect();
    const mirror = document.createElement("div");
    const span = document.createElement("span");
    const properties = [
      "fontFamily", "fontSize", "fontWeight", "fontStyle", "letterSpacing",
      "textTransform", "wordSpacing", "textIndent", "whiteSpace", "wordWrap",
      "lineHeight", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft",
      "borderTopWidth", "borderRightWidth", "borderBottomWidth", "borderLeftWidth",
      "boxSizing", "width"
    ];
    mirror.style.position = "fixed";
    mirror.style.left = `${box.left}px`;
    mirror.style.top = `${box.top}px`;
    mirror.style.margin = "0";
    mirror.style.visibility = "hidden";
    mirror.style.overflow = "hidden";
    for (const property of properties) mirror.style[property] = style[property];
    mirror.style.height = "auto";
    mirror.style.minHeight = "0";
    mirror.style.maxHeight = "none";
    mirror.textContent = element.value.slice(0, position);
    span.textContent = element.value.slice(position, position + 1) || ".";
    mirror.append(span);
    document.body.append(mirror);
    const caret = span.getBoundingClientRect();
    mirror.remove();
    const left = Math.max(box.left, caret.left - element.scrollLeft);
    const top = Math.max(box.top, caret.top - element.scrollTop);
    const bottom = Math.max(box.top, caret.bottom - element.scrollTop);
    return { left, top, bottom };
  }

  function allSuggestions() {
    return [...globalThis.arduinoSuggestions, ...settings.customSuggestions]
      .filter(item => item && item.name && item.snippet)
      .filter(item => item.category === "custom" || settings.categories[item.category] !== false);
  }

  function rankSuggestions(editor) {
    if (editor.inComment) return [];
    const prefix = editor.prefix.toLowerCase();
    if (!prefix && !editor.memberObject) return [];
    const context = editor.before.slice(-800);
    const inSetup = /void\s+setup\s*\(\s*\)\s*\{[^}]*$/s.test(context);
    const inLoop = /void\s+loop\s*\(\s*\)\s*\{[^}]*$/s.test(context);

    return allSuggestions().map(item => {
      const name = item.name.toLowerCase();
      let score;
      if (editor.directive) {
        score = item.kind === "Directive" && name.startsWith(prefix) ? 175 + prefix.length : 0;
      } else if (editor.memberObject) {
        const memberName = `${editor.memberObject.toLowerCase()}.`;
        const matchingMember = name.startsWith(memberName);
        const memberPrefix = name.slice(memberName.length);
        score = matchingMember && memberPrefix.startsWith(prefix) ? 150 + prefix.length : 0;
      } else {
        score = name.startsWith(prefix) ? 100 + prefix.length : 0;
      }
      if (!score) return null;
      if (inSetup && ["pins", "analog", "serial", "communication", "components"].includes(item.category)) score += 4;
      if (inLoop && ["pins", "analog", "timing", "serial", "communication", "components"].includes(item.category)) score += 4;
      return { item, score };
    }).filter(Boolean).sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name))
      .map(entry => entry.item);
  }

  function render() {
    popup.replaceChildren();
    const list = document.createElement("div");
    list.className = "arduino-assist-items";
    matches.forEach((item, index) => {
      const row = document.createElement("div");
      row.className = "arduino-assist-item";
      row.setAttribute("role", "option");
      row.setAttribute("aria-selected", String(index === selectedIndex));
      row.id = `arduino-assist-option-${index}`;
      const name = document.createElement("span");
      name.className = "arduino-assist-name";
      appendHighlightedName(name, item.name, currentEditor);
      const kind = document.createElement("span");
      kind.className = "arduino-assist-kind";
      kind.textContent = item.kind || defaultKind(item.category);
      const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      icon.setAttribute("viewBox", "0 0 16 16");
      icon.setAttribute("aria-hidden", "true");
      icon.classList.add("arduino-assist-icon");
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", "M9.6 1.1a4.2 4.2 0 0 0-5.3 5.3L1.2 9.5a1.8 1.8 0 0 0 2.5 2.5l3.1-3.1a4.2 4.2 0 0 0 5.3-5.3L9.7 6 7.9 4.2zM2.8 11.1a.6.6 0 1 1 0-1.2.6.6 0 0 1 0 1.2");
      icon.append(path);
      row.append(icon, name, kind);
      row.addEventListener("mousedown", event => {
        event.preventDefault();
        choose(index);
      });
      list.append(row);
    });
    popup.append(list);
    if (settings.descriptions && matches[selectedIndex]) {
      const item = matches[selectedIndex];
      const details = document.createElement("div");
      details.className = "arduino-assist-details";
      const signature = document.createElement("div");
      signature.className = "arduino-assist-signature";
      signature.textContent = item.signature || "";
      details.append(signature);
      const lang = settings.language === "en" ? "en" : "sk";
      const descriptionText = item.description && (item.description[lang] || item.description.en);
      if (descriptionText) {
        const description = document.createElement("div");
        description.className = "arduino-assist-description";
        description.textContent = descriptionText;
        details.append(description);
      }
      popup.append(details);
    }
    popup.hidden = matches.length === 0;
    if (!popup.hidden) {
      popup.style.left = `${Math.max(8, Math.min(currentEditor.rect.left, innerWidth - popup.offsetWidth - 8))}px`;
      const belowCursor = currentEditor.rect.bottom + 2;
      const fitsBelow = belowCursor + popup.offsetHeight <= innerHeight - 8;
      const top = fitsBelow
        ? belowCursor
        : Math.max(8, currentEditor.rect.top - popup.offsetHeight - 2);
      popup.style.top = `${top}px`;
      popup.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
    }
  }

  function appendHighlightedName(element, name, editor) {
    const prefix = editor.prefix;
    if (!prefix) {
      element.textContent = name;
      return;
    }
    const searchStart = editor.memberObject ? editor.memberObject.length + 1 : 0;
    const index = name.toLowerCase().indexOf(prefix.toLowerCase(), searchStart);
    if (index < 0) {
      element.textContent = name;
      return;
    }
    element.append(document.createTextNode(name.slice(0, index)));
    const matched = document.createElement("span");
    matched.className = "arduino-assist-match";
    matched.textContent = name.slice(index, index + prefix.length);
    element.append(matched, document.createTextNode(name.slice(index + prefix.length)));
  }

  function defaultKind(category) {
    if (category === "basics") return "Snippet";
    if (category === "components") return "Example";
    if (category === "serial" || category === "communication") return "Method";
    return "Function";
  }

  function hide() {
    matches = [];
    if (popup) popup.hidden = true;
  }

  function parseSnippet(source) {
    const stops = [];
    let text = "";
    let cursor = 0;
    const pattern = /\$\{(\d+)(?::([^}]*))?\}/g;
    let match;
    while ((match = pattern.exec(source))) {
      text += source.slice(cursor, match.index);
      const start = text.length;
      text += match[2] || "";
      const order = Number(match[1]);
      if (!stops.some(stop => stop.order === order)) {
        stops.push({ order, start, end: text.length });
      }
      cursor = pattern.lastIndex;
    }
    text += source.slice(cursor);
    stops.sort((a, b) => a.order - b.order);
    return { text, stops };
  }

  function consumeKey(event) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  function choose(index) {
    const item = matches[index];
    if (!item || !currentEditor) return;
    const snippet = parseSnippet(item.snippet);
    activeSnippet = null;
    const base = currentEditor.from - (item.prefixExtra || 0);
    const first = snippet.stops[0];
    currentEditor.replace(
      snippet.text,
      first ? first.start : snippet.text.length,
      first ? first.end : snippet.text.length,
      item.prefixExtra
    );
    if (snippet.stops.length) {
      activeSnippet = {
        identity: currentEditor.identity,
        base,
        end: base + snippet.text.length,
        stops: snippet.stops,
        index: 0,
        currentRange: {
          start: base + snippet.stops[0].start,
          end: base + snippet.stops[0].end,
          selectionStart: base + snippet.stops[0].start,
          selectionEnd: base + snippet.stops[0].end
        }
      };
    }
    hide();
  }

  function advanceSnippet(event, target) {
    if (!activeSnippet || event.key !== "Tab") return false;
    const editor = getEditor(target);
    if (!editor || editor.identity !== activeSnippet.identity) {
      activeSnippet = null;
      return false;
    }
    const currentRange = activeSnippet.currentRange;
    if (currentRange && (editor.start !== currentRange.selectionStart || editor.end !== currentRange.selectionEnd)) {
      activeSnippet = null;
      return false;
    }
    consumeKey(event);
    if (activeSnippet.index + 1 < activeSnippet.stops.length) {
      activeSnippet.index += 1;
      const next = activeSnippet.stops[activeSnippet.index];
      activeSnippet.currentRange = {
        start: activeSnippet.base + next.start,
        end: activeSnippet.base + next.end,
        selectionStart: activeSnippet.base + next.start,
        selectionEnd: activeSnippet.base + next.end
      };
      editor.select(activeSnippet.currentRange.start, activeSnippet.currentRange.end);
    } else {
      editor.select(activeSnippet.end, activeSnippet.end);
      activeSnippet = null;
    }
    return true;
  }

  function updateSnippetPositions(target) {
    if (!activeSnippet || !activeSnippet.currentRange) return;
    const editor = getEditor(target);
    if (!editor || editor.identity !== activeSnippet.identity) return;
    const range = activeSnippet.currentRange;
    if (editor.start < range.start) {
      activeSnippet = null;
      return;
    }
    const delta = editor.start - range.end;
    for (const stop of activeSnippet.stops) {
      if (stop.start > range.start - activeSnippet.base) {
        stop.start += delta;
        stop.end += delta;
      }
    }
    activeSnippet.end += delta;
    range.end = editor.start;
    range.selectionStart = editor.start;
    range.selectionEnd = editor.end;
  }

  function update(target) {
    if (!popup) createPopup();
    const editor = getEditor(target);
    if (!editor) {
      hide();
      return;
    }
    currentEditor = editor;
    matches = rankSuggestions(editor);
    selectedIndex = 0;
    render();
  }

  document.addEventListener("input", event => {
    interactionVersion += 1;
    updateSnippetPositions(event.target);
    update(event.target);
  }, true);
  document.addEventListener("keyup", event => {
    if (["ArrowDown", "ArrowUp", "Enter", "Tab", "Escape"].includes(event.key)) return;
    update(event.target);
  }, true);
  document.addEventListener("keydown", event => {
    interactionVersion += 1;
    if (advanceSnippet(event, event.target)) return;
    if (popup.hidden || !matches.length) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      consumeKey(event);
      selectedIndex = (selectedIndex + (event.key === "ArrowDown" ? 1 : matches.length - 1)) % matches.length;
      render();
      popup.querySelector(`[aria-selected="true"]`)?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter" || event.key === "Tab") {
      consumeKey(event);
      choose(selectedIndex);
    } else if (event.key === "Escape") {
      consumeKey(event);
      hide();
    }
  }, true);
  document.addEventListener("pointerdown", () => {
    interactionVersion += 1;
  }, true);
  document.addEventListener("focusin", event => {
    if (getEditor(event.target)) update(event.target);
  }, true);
  document.addEventListener("click", event => {
    if (popup && !popup.contains(event.target) && !getEditor(event.target)) hide();
  }, true);
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.settings) {
      readSettings().then(() => currentEditor && update(document.activeElement));
    }
  });
  readSettings();
})();
