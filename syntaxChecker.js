(() => {
  const closingFor = { "(": ")", "[": "]", "{": "}" };
  const openingFor = { ")": "(", "]": "[", "}": "{" };

  function check(source) {
    const text = typeof source === "string" ? source : "";
    const errors = [];
    const stack = [];
    const lineStarts = [0];

    for (let index = 0; index < text.length; index += 1) {
      if (text[index] === "\r") {
        if (text[index + 1] === "\n") index += 1;
        lineStarts.push(index + 1);
      } else if (text[index] === "\n") {
        lineStarts.push(index + 1);
      }
    }

    function addError(code, index, token, expected, end) {
      let low = 0;
      let high = lineStarts.length;
      while (low < high) {
        const middle = Math.floor((low + high) / 2);
        if (lineStarts[middle] <= index) low = middle + 1;
        else high = middle;
      }
      const lineIndex = Math.max(0, low - 1);
      const details = { token, expected };
      const messages = {
        "unexpected-close": {
          sk: `Neočakávaná uzatváracia zátvorka "${token}".`,
          en: `Unexpected closing delimiter "${token}".`
        },
        "mismatched-close": {
          sk: `Zátvorka "${token}" nesedí; očakáva sa "${expected}".`,
          en: `Mismatched "${token}"; expected "${expected}".`
        },
        "unclosed-open": {
          sk: `Chýba uzatváracia zátvorka "${expected}".`,
          en: `Missing closing delimiter "${expected}".`
        },
        "unterminated-comment": {
          sk: "Blokový komentár nie je ukončený.",
          en: "Block comment is not closed."
        },
        "unterminated-string": {
          sk: "Textový reťazec nie je ukončený.",
          en: "String literal is not closed."
        },
        "unterminated-character": {
          sk: "Znakový literál nie je ukončený.",
          en: "Character literal is not closed."
        },
        "unterminated-raw-string": {
          sk: "Surový textový reťazec nie je ukončený.",
          en: "Raw string literal is not closed."
        }
      };
      errors.push({
        code,
        index,
        start: index,
        end: Math.min(text.length, Math.max(index + 1, end || index + 1)),
        line: lineIndex + 1,
        column: index - lineStarts[lineIndex] + 1,
        token: details.token,
        expected: details.expected,
        sk: messages[code].sk,
        en: messages[code].en
      });
    }

    for (let index = 0; index < text.length;) {
      const character = text[index];
      const next = text[index + 1];

      if (/\s/.test(character)) {
        index += 1;
        continue;
      }

      const rawString = text.slice(index).match(/^(?:u8|u|U|L)?R"([^ ()\\\t\r\n]{0,16})\(/);
      if (rawString) {
        const terminator = `)${rawString[1]}"`;
        const end = text.indexOf(terminator, index + rawString[0].length);
        if (end < 0) {
          addError("unterminated-raw-string", index, undefined, undefined, index + 2);
          break;
        }
        index = end + terminator.length;
        continue;
      }

      if (character === "/" && next === "/") {
        index += 2;
        while (index < text.length && text[index] !== "\n" && text[index] !== "\r") index += 1;
        continue;
      }

      if (character === "/" && next === "*") {
        const end = text.indexOf("*/", index + 2);
        if (end < 0) {
          addError("unterminated-comment", index, undefined, undefined, index + 2);
          break;
        }
        index = end + 2;
        continue;
      }

      if (character === "\"" || character === "'") {
        const quote = character;
        const start = index;
        index += 1;
        let closed = false;
        while (index < text.length) {
          if (text[index] === "\\") {
            if (text[index + 1] === "\r") {
              index += text[index + 2] === "\n" ? 3 : 2;
            } else if (text[index + 1] === "\n") {
              index += 2;
            } else {
              index += 2;
            }
            continue;
          }
          if (text[index] === quote) {
            index += 1;
            closed = true;
            break;
          }
          if (text[index] === "\r" || text[index] === "\n") break;
          index += 1;
        }
        if (!closed) {
          addError(quote === "\"" ? "unterminated-string" : "unterminated-character", start, undefined, undefined, start + 1);
        }
        continue;
      }

      if (closingFor[character]) {
        stack.push({ character, index });
        index += 1;
        continue;
      }

      if (openingFor[character]) {
        if (!stack.length) {
          addError("unexpected-close", index, character, undefined, index + 1);
        } else if (stack[stack.length - 1].character === openingFor[character]) {
          stack.pop();
        } else {
          let matchingIndex = stack.length - 1;
          while (matchingIndex >= 0 && stack[matchingIndex].character !== openingFor[character]) {
            matchingIndex -= 1;
          }
          const expected = closingFor[stack[stack.length - 1].character];
          addError("mismatched-close", index, character, expected, index + 1);
          if (matchingIndex < 0) stack.pop();
          else stack.length = matchingIndex;
        }
      }

      index += 1;
    }

    for (let index = stack.length - 1; index >= 0; index -= 1) {
      const open = stack[index];
      addError("unclosed-open", open.index, open.character, closingFor[open.character], open.index + 1);
    }

    errors.sort((left, right) => left.index - right.index);
    return {
      errors: errors.slice(0, 30),
      total: errors.length
    };
  }

  globalThis.arduinoSyntaxChecker = { check };
})();
