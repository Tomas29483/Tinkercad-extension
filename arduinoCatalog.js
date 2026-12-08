globalThis.arduinoSuggestionCategories = [
  { id: "basics", label: "Základy a riadenie programu" },
  { id: "variables", label: "Premenné a dátové typy" },
  { id: "constants", label: "Konštanty a hodnoty" },
  { id: "pins", label: "Digitálne I/O" },
  { id: "analog", label: "Analógové I/O" },
  { id: "math", label: "Matematika a trigonometria" },
  { id: "bits", label: "Bity a bajty" },
  { id: "characters", label: "Znaky" },
  { id: "timing", label: "Časovanie a náhodné čísla" },
  { id: "interrupts", label: "Prerušenia a pokročilé I/O" },
  { id: "serial", label: "Serial" },
  { id: "communication", label: "SPI, Wire, Print a Stream" },
  { id: "usb", label: "USB klávesnica a myš" },
  { id: "wifi", label: "Wi-Fi a sieťové API" },
  { id: "components", label: "Príklady súčiastok" }
];

const categoryDescriptions = {
  basics: {
    sk: "Riadenie toku a základná syntax programu.",
    en: "Program flow and basic language syntax."
  },
  variables: {
    sk: "Typy, premenné a textové hodnoty.",
    en: "Types, variables, and text values."
  },
  constants: {
    sk: "Vstavaná konštanta alebo preddefinovaná hodnota.",
    en: "Built-in constant or predefined value."
  },
  pins: {
    sk: "Digitálne vstupy a výstupy.",
    en: "Digital input and output."
  },
  analog: {
    sk: "Analógové vstupy a PWM výstupy.",
    en: "Analog inputs and PWM outputs."
  },
  math: {
    sk: "Matematická alebo trigonometrická funkcia.",
    en: "Mathematical or trigonometric function."
  },
  bits: {
    sk: "Práca s bitmi a bajtmi.",
    en: "Bit and byte manipulation."
  },
  characters: {
    sk: "Testuje vlastnosť znaku.",
    en: "Tests a character property."
  },
  timing: {
    sk: "Časová alebo náhodná funkcia.",
    en: "Timing or random-number function."
  },
  interrupts: {
    sk: "Prerušenia a pokročilé I/O.",
    en: "Interrupts and advanced I/O."
  },
  serial: {
    sk: "Metóda sériového portu Arduino.",
    en: "Arduino serial-port method."
  },
  communication: {
    sk: "Komunikačné API alebo metóda Stream/Print.",
    en: "Communication API or Stream/Print method."
  },
  usb: {
    sk: "USB API; dostupnosť závisí od dosky.",
    en: "USB API; availability depends on the board."
  },
  wifi: {
    sk: "Wi-Fi API; vyžaduje kompatibilnú dosku a knižnicu.",
    en: "Wi-Fi API; requires a compatible board and library."
  },
  components: {
    sk: "Ukážková šablóna pre súčiastku.",
    en: "Example snippet for a circuit component."
  }
};

const catalog = [];

function addFunction(name, category, args, summary, kind) {
  const parameters = args ? args.split(",").map(value => value.trim()) : [];
  const snippetArguments = parameters.map((value, index) => `\${${index + 1}:${value}}`).join(", ");
  const signature = `${name}(${parameters.join(", ")})`;
  const resolvedKind = ["usb", "wifi"].includes(category) ? "Board API" : kind || "Function";
  catalog.push({
    name,
    category,
    kind: resolvedKind,
    signature,
    description: summary || categoryDescriptions[category],
    snippet: `${name}(${snippetArguments});`
  });
}

function addConstant(name, category, description) {
  catalog.push({
    name,
    category,
    kind: "Constant",
    signature: "Arduino constant",
    description: description || categoryDescriptions.constants,
    snippet: name
  });
}

function addKeyword(name, signature, snippet, description) {
  catalog.push({
    name,
    category: "basics",
    kind: "Keyword",
    signature,
    description: description || categoryDescriptions.basics,
    snippet
  });
}

[
  ["if", "condition", "Podmienené vykonanie kódu.", "Runs code when a condition is true."],
  ["else", "if (condition)", "Vetva pre opačný prípad.", "Alternative branch of a condition."],
  ["for", "initialization; condition; step", "Cyklus s počítadlom.", "Counter-controlled loop."],
  ["while", "condition", "Opakuje kód, kým platí podmienka.", "Repeats while a condition is true."],
  ["do", "while (condition)", "Cyklus, ktorý sa vykoná aspoň raz.", "Loop that executes at least once."],
  ["switch", "value", "Výber vetvy podľa hodnoty.", "Selects a branch based on a value."],
  ["case", "value:", "Vetva príkazu switch.", "A branch in a switch statement."],
  ["default", ":", "Predvolená vetva príkazu switch.", "Default switch branch."],
  ["break", "", "Ukončí cyklus alebo vetvu switch.", "Exits a loop or switch branch."],
  ["continue", "", "Preskočí na ďalšiu iteráciu cyklu.", "Skips to the next loop iteration."],
  ["return", "value", "Ukončí funkciu a prípadne vráti hodnotu.", "Exits a function and optionally returns a value."],
  ["goto", "label", "Preskočí na označený riadok.", "Jumps to a labeled statement."]
].forEach(([name, arg, sk, en]) => {
  if (name === "if") {
    addKeyword(name, "if (condition)", "if (\${1:condition}) {\n  \${2:// code}\n}", { sk, en });
  } else if (name === "else") {
    addKeyword(name, "else", "else {\n  \${1:// code}\n}", { sk, en });
  } else if (name === "for") {
    addKeyword(name, "for (initialization; condition; step)", "for (int \${1:i} = 0; \${1:i} < \${2:count}; \${1:i}++) {\n  \${3:// code}\n}", { sk, en });
  } else if (name === "while") {
    addKeyword(name, "while (condition)", "while (\${1:condition}) {\n  \${2:// code}\n}", { sk, en });
  } else if (name === "do") {
    addKeyword(name, "do...while (condition)", "do {\n  \${1:// code}\n} while (\${2:condition});", { sk, en });
  } else if (name === "switch") {
    addKeyword(name, "switch (value)", "switch (\${1:value}) {\n  case \${2:1}:\n    \${3:// code}\n    break;\n  default:\n    break;\n}", { sk, en });
  } else if (name === "case") {
    addKeyword(name, "case value:", "case \${1:value}:\n  \${2:// code}\n  break;", { sk, en });
  } else if (name === "default") {
    addKeyword(name, "default:", "default:\n  \${1:// code}\n  break;", { sk, en });
  } else if (name === "break" || name === "continue") {
    addKeyword(name, name, `${name};`, { sk, en });
  } else if (name === "return") {
    addKeyword(name, "return value", "return \${1:value};", { sk, en });
  } else {
    addKeyword(name, "goto label", "goto \${1:label};", { sk, en });
  }
});

catalog.push(
  {
    name: "else if",
    category: "basics",
    kind: "Keyword",
    signature: "else if (condition)",
    description: { sk: "Pridá ďalšiu podmienku do vetvenia.", en: "Adds another condition to a branch." },
    snippet: "else if (\${1:condition}) {\n  \${2:// code}\n}"
  },
  {
    name: "include",
    category: "basics",
    kind: "Directive",
    signature: "#include <library>",
    description: { sk: "Pripojí hlavičkový súbor knižnice.", en: "Includes a library header file." },
    snippet: "#include <\${1:library.h}>",
    prefixExtra: 1
  },
  {
    name: "define",
    category: "basics",
    kind: "Directive",
    signature: "#define NAME value",
    description: { sk: "Definuje makro pre prekladač.", en: "Defines a preprocessor macro." },
    snippet: "#define \${1:NAME} \${2:value}",
    prefixExtra: 1
  }
);

[
  ["void", "Function without a return value.", "Funkcia bez návratovej hodnoty."],
  ["bool", "Boolean value: true or false.", "Logická hodnota true alebo false."],
  ["boolean", "Arduino alias for a Boolean value.", "Arduino typ pre logickú hodnotu."],
  ["char", "Character or small integer type.", "Typ pre znak alebo malé celé číslo."],
  ["unsigned char", "Unsigned character-sized integer.", "Neznamienkový typ veľkosti char."],
  ["byte", "Unsigned 8-bit integer.", "Neznamienkové 8-bitové celé číslo."],
  ["int", "Integer type.", "Typ pre celé číslo."],
  ["unsigned int", "Unsigned integer type.", "Neznamienkový typ pre celé číslo."],
  ["short", "Short integer type.", "Krátky celočíselný typ."],
  ["long", "Long integer type.", "Dlhý celočíselný typ."],
  ["unsigned long", "Unsigned long integer type.", "Neznamienkový dlhý celočíselný typ."],
  ["word", "Unsigned 16-bit value on classic AVR boards.", "Neznamienková 16-bitová hodnota na AVR."],
  ["float", "Single-precision floating-point type.", "Typ pre desatinné čísla s jednoduchou presnosťou."],
  ["double", "Floating-point type; precision varies by board.", "Desatinný typ, presnosť závisí od dosky."],
  ["String", "Arduino dynamic string class.", "Arduino trieda pre textové reťazce."],
  ["array", "Collection of values of the same type.", "Pole hodnôt rovnakého typu."],
  ["size_t", "Unsigned type used for sizes and indexes.", "Neznamienkový typ pre veľkosti a indexy."],
  ["uint8_t", "Unsigned 8-bit integer type.", "Neznamienkový 8-bitový celočíselný typ."],
  ["uint16_t", "Unsigned 16-bit integer type.", "Neznamienkový 16-bitový celočíselný typ."],
  ["uint32_t", "Unsigned 32-bit integer type.", "Neznamienkový 32-bitový celočíselný typ."],
  ["int8_t", "Signed 8-bit integer type.", "Znamienkový 8-bitový celočíselný typ."],
  ["int16_t", "Signed 16-bit integer type.", "Znamienkový 16-bitový celočíselný typ."],
  ["int32_t", "Signed 32-bit integer type.", "Znamienkový 32-bitový celočíselný typ."]
].forEach(([name, en, sk]) => {
  catalog.push({
    name,
    category: "variables",
    kind: "Type",
    signature: name,
    description: { sk, en },
    snippet: name === "String" ? 'String \${1:text} = "\${2:hello}";' : `${name} \${1:value};`
  });
});

[
  ["const", "Declares a value that should not change.", "Označí hodnotu, ktorá sa nemá meniť."],
  ["static", "Gives a local variable a lifetime across calls.", "Zachová lokálnu premennú medzi volaniami."],
  ["volatile", "Marks a value that may change outside normal program flow.", "Označí hodnotu menenú mimo bežného toku programu."],
  ["extern", "Declares a variable or function defined elsewhere.", "Označí premennú alebo funkciu definovanú inde."],
  ["constexpr", "Declares a value evaluable at compile time.", "Označí hodnotu vypočítateľnú pri preklade."],
  ["struct", "Declares a custom data structure.", "Deklaruje vlastnú dátovú štruktúru."],
  ["enum", "Declares a set of named values.", "Deklaruje skupinu pomenovaných hodnôt."],
  ["class", "Declares a C++ class.", "Deklaruje triedu C++."],
  ["typedef", "Creates an alias for a type.", "Vytvorí alias pre dátový typ."],
  ["sizeof", "Returns the size of a type or value in bytes.", "Vráti veľkosť typu alebo hodnoty v bajtoch."]
].forEach(([name, en, sk]) => {
  catalog.push({
    name,
    category: "variables",
    kind: name === "sizeof" ? "Function" : "Keyword",
    signature: name === "sizeof" ? "sizeof(type)" : name,
    description: { sk, en },
    snippet: name === "struct"
      ? "struct \${1:Name} {\n  \${2:int value;}\n};"
      : name === "enum"
        ? "enum \${1:Name} {\n  \${2:First},\n  \${3:Second}\n};"
        : name === "class"
          ? "class \${1:Name} {\npublic:\n  \${2:// members}\n};"
          : name === "typedef"
            ? "typedef \${1:int} \${2:NewType};"
            : name === "sizeof"
              ? "sizeof(\${1:type})"
              : `${name} \${1:value};`
  });
});

[
  ["HIGH", "Digital output high / active state.", "Logická úroveň HIGH alebo aktívny stav."],
  ["LOW", "Digital output low / inactive state.", "Logická úroveň LOW alebo neaktívny stav."],
  ["INPUT", "Configures a pin as input.", "Nastaví pin ako vstup."],
  ["OUTPUT", "Configures a pin as output.", "Nastaví pin ako výstup."],
  ["INPUT_PULLUP", "Input with the internal pull-up resistor enabled.", "Vstup so zapnutým interným pull-up rezistorom."],
  ["LED_BUILTIN", "Built-in LED pin for the current board.", "Pin vstavanej LED aktuálnej dosky."],
  ["NOT_AN_INTERRUPT", "Value indicating that a pin has no external interrupt.", "Hodnota označujúca pin bez externého prerušenia."],
  ["true", "Boolean true value.", "Logická hodnota pravda."],
  ["false", "Boolean false value.", "Logická hodnota nepravda."],
  ["PI", "The mathematical constant pi.", "Matematická konštanta pí."],
  ["HALF_PI", "Half of pi.", "Polovica pí."],
  ["TWO_PI", "Two times pi.", "Dvojnásobok pí."],
  ["EULER", "Euler's number.", "Eulerovo číslo."],
  ["DEG_TO_RAD", "Degrees-to-radians conversion constant.", "Konštanta na prevod stupňov na radiány."],
  ["RAD_TO_DEG", "Radians-to-degrees conversion constant.", "Konštanta na prevod radiánov na stupne."],
  ["NULL", "Null pointer constant.", "Konštanta nulového ukazovateľa."],
  ["DEC", "Decimal number format.", "Desiatkový formát čísla."],
  ["HEX", "Hexadecimal number format.", "Šestnástkový formát čísla."],
  ["OCT", "Octal number format.", "Osmičkový formát čísla."],
  ["BIN", "Binary number format.", "Binárny formát čísla."],
  ["LSBFIRST", "Least-significant-bit first bit order.", "Poradie bitov od najmenej významného."],
  ["MSBFIRST", "Most-significant-bit first bit order.", "Poradie bitov od najviac významného."],
  ["CHANGE", "Interrupt on any pin state change.", "Prerušenie pri každej zmene stavu pinu."],
  ["RISING", "Interrupt on a rising signal edge.", "Prerušenie pri nábežnej hrane signálu."],
  ["FALLING", "Interrupt on a falling signal edge.", "Prerušenie pri zostupnej hrane signálu."],
  ["DEFAULT", "Default analog reference voltage.", "Predvolené referenčné napätie analógového vstupu."],
  ["INTERNAL", "Internal analog reference voltage.", "Interné referenčné napätie analógového vstupu."],
  ["INTERNAL1V1", "1.1 V internal reference on supported boards.", "Interná referencia 1,1 V na podporovaných doskách."],
  ["INTERNAL2V56", "2.56 V internal reference on supported boards.", "Interná referencia 2,56 V na podporovaných doskách."],
  ["EXTERNAL", "External analog reference voltage.", "Externé referenčné napätie analógového vstupu."]
].forEach(([name, en, sk]) => {
  addConstant(name, "constants", { sk, en });
});

[
  ["A0", "Analog input pin A0."],
  ["A1", "Analog input pin A1."],
  ["A2", "Analog input pin A2."],
  ["A3", "Analog input pin A3."],
  ["A4", "Analog input pin A4."],
  ["A5", "Analog input pin A5."]
].forEach(([name, en]) => addConstant(name, "constants", { en, sk: `Analógový vstupný pin ${name}.` }));

[
  ["analogReadResolution", "bits", "Sets the number of bits returned by analogRead.", "Nastaví počet bitov výsledku funkcie analogRead."],
  ["analogReference", "type", "Selects the analog input reference voltage.", "Vyberie referenčné napätie analógového vstupu."],
  ["analogWriteResolution", "bits", "Sets the resolution of analogWrite output.", "Nastaví rozlíšenie výstupu funkcie analogWrite."],
  ["abs", "value", "Returns the absolute value.", "Vráti absolútnu hodnotu."],
  ["constrain", "value, minimum, maximum", "Limits a value to a range.", "Obmedzí hodnotu na zadaný rozsah."],
  ["map", "value, fromLow, fromHigh, toLow, toHigh", "Maps a value from one range to another.", "Prepočíta hodnotu z jedného rozsahu do druhého."],
  ["max", "value1, value2", "Returns the larger of two values.", "Vráti väčšiu z dvoch hodnôt."],
  ["min", "value1, value2", "Returns the smaller of two values.", "Vráti menšiu z dvoch hodnôt."],
  ["pow", "base, exponent", "Raises a number to a power.", "Umocní číslo na zadanú hodnotu."],
  ["sq", "value", "Returns the square of a value.", "Vráti druhú mocninu hodnoty."],
  ["sqrt", "value", "Returns the square root.", "Vráti druhú odmocninu."],
  ["cos", "radians", "Returns the cosine of an angle in radians.", "Vráti kosínus uhla v radiánoch."],
  ["sin", "radians", "Returns the sine of an angle in radians.", "Vráti sínus uhla v radiánoch."],
  ["tan", "radians", "Returns the tangent of an angle in radians.", "Vráti tangens uhla v radiánoch."],
  ["bit", "bit", "Creates a value with one selected bit set.", "Vytvorí hodnotu s nastaveným vybraným bitom."],
  ["bitClear", "value, bit", "Clears a bit in a value.", "Vynuluje bit v hodnote."],
  ["bitRead", "value, bit", "Reads a selected bit.", "Prečíta vybraný bit."],
  ["bitSet", "value, bit", "Sets a bit in a value.", "Nastaví bit v hodnote."],
  ["bitWrite", "value, bit, bitValue", "Writes a bit value into a number.", "Zapíše hodnotu do vybraného bitu."],
  ["highByte", "value", "Returns the high byte of a word.", "Vráti horný bajt hodnoty."],
  ["lowByte", "value", "Returns the low byte of a word.", "Vráti dolný bajt hodnoty."],
  ["isAlpha", "character", "Checks whether a character is alphabetic.", "Overí, či je znak písmeno."],
  ["isAlphaNumeric", "character", "Checks whether a character is a letter or digit.", "Overí, či je znak písmeno alebo číslica."],
  ["isAscii", "character", "Checks whether a character is ASCII.", "Overí, či je znak ASCII."],
  ["isControl", "character", "Checks whether a character is a control character.", "Overí, či je znak riadiaci znak."],
  ["isDigit", "character", "Checks whether a character is a digit.", "Overí, či je znak číslica."],
  ["isGraph", "character", "Checks whether a character is printable and not a space.", "Overí tlačiteľný znak, ktorý nie je medzera."],
  ["isHexadecimalDigit", "character", "Checks whether a character is hexadecimal.", "Overí, či je znak šestnástková číslica."],
  ["isLowerCase", "character", "Checks whether a character is lowercase.", "Overí, či je znak malé písmeno."],
  ["isPrintable", "character", "Checks whether a character is printable.", "Overí, či je znak tlačiteľný."],
  ["isPunct", "character", "Checks whether a character is punctuation.", "Overí, či je znak interpunkcia."],
  ["isSpace", "character", "Checks whether a character is a space.", "Overí, či je znak medzera."],
  ["isUpperCase", "character", "Checks whether a character is uppercase.", "Overí, či je znak veľké písmeno."],
  ["isWhitespace", "character", "Checks whether a character is whitespace.", "Overí, či je znak biely znak."],
  ["delayMicroseconds", "microseconds", "Pauses execution for microseconds.", "Pozastaví program na zadaný počet mikrosekúnd."],
  ["micros", "", "Returns microseconds since the program started.", "Vráti čas od spustenia programu v mikrosekundách."],
  ["random", "minimum, maximum", "Returns a pseudo-random number in a range.", "Vráti pseudonáhodné číslo z rozsahu."],
  ["randomSeed", "seed", "Initializes the pseudo-random generator.", "Inicializuje generátor pseudonáhodných čísel."],
  ["attachInterrupt", "interrupt, function, mode", "Attaches a function to an external interrupt.", "Priradí funkciu k externému prerušeniu."],
  ["detachInterrupt", "interrupt", "Disables an external interrupt.", "Vypne externé prerušenie."],
  ["digitalPinToInterrupt", "pin", "Converts a digital pin to an interrupt number.", "Prevedie digitálny pin na číslo prerušenia."],
  ["interrupts", "", "Enables interrupts.", "Povolí prerušenia."],
  ["noInterrupts", "", "Disables interrupts.", "Zakáže prerušenia."],
  ["noTone", "pin", "Stops tone generation on a pin.", "Zastaví generovanie tónu na pine."],
  ["pulseIn", "pin, value, timeout", "Measures the length of a pulse.", "Zmeria dĺžku impulzu."],
  ["pulseInLong", "pin, value, timeout", "Measures a pulse using a longer timeout.", "Zmeria impulz s dlhším časovým limitom."],
  ["shiftIn", "dataPin, clockPin, bitOrder", "Reads a byte from a shift register.", "Načíta bajt z posuvného registra."],
  ["shiftOut", "dataPin, clockPin, bitOrder, value", "Sends a byte to a shift register.", "Odošle bajt do posuvného registra."],
  ["tone", "pin, frequency, duration", "Generates a square-wave tone on a pin.", "Vygeneruje tón na výstupnom pine."],
  ["serialEvent", "", "Handles incoming serial data when supported by the board.", "Spracuje sériové dáta na doskách, ktoré to podporujú."]
].forEach(([name, args, en, sk]) => {
  const category = [
    "analogReadResolution", "analogReference", "analogWriteResolution"
  ].includes(name) ? "analog"
    : ["cos", "sin", "tan"].includes(name) ? "math"
      : ["abs", "constrain", "map", "max", "min", "pow", "sq", "sqrt"].includes(name) ? "math"
        : ["bit", "bitClear", "bitRead", "bitSet", "bitWrite", "highByte", "lowByte"].includes(name) ? "bits"
          : name.startsWith("is") ? "characters"
            : ["delayMicroseconds", "micros", "random", "randomSeed"].includes(name) ? "timing"
              : ["attachInterrupt", "detachInterrupt", "digitalPinToInterrupt", "interrupts", "noInterrupts", "noTone", "pulseIn", "pulseInLong", "shiftIn", "shiftOut", "tone"].includes(name) ? "interrupts"
                : name === "serialEvent" ? "serial" : "pins";
  const kind = ["analogReadResolution", "analogWriteResolution"].includes(name) ? "Board API" : undefined;
  const description = name === "analogReadResolution" || name === "analogWriteResolution"
    ? {
      sk: `${sk} Dostupnosť a podporované rozlíšenie závisia od dosky.`,
      en: `${en} Availability and supported resolution depend on the board.`
    }
    : { sk, en };
  addFunction(name, category, args, description, kind);
});

[
  ["String.length", "", "Returns the number of characters in the string.", "Vráti počet znakov v reťazci."],
  ["String.charAt", "index", "Returns the character at an index.", "Vráti znak na zadanom indexe."],
  ["String.compareTo", "other", "Compares two strings.", "Porovná dva reťazce."],
  ["String.concat", "value", "Appends a value to the string.", "Pripojí hodnotu na koniec reťazca."],
  ["String.c_str", "", "Returns a pointer to the character buffer.", "Vráti ukazovateľ na znakový buffer."],
  ["String.endsWith", "value", "Checks whether the string ends with a value.", "Overí, či reťazec končí zadanou hodnotou."],
  ["String.equals", "value", "Checks whether two strings are equal.", "Overí, či sú reťazce rovnaké."],
  ["String.equalsIgnoreCase", "value", "Compares strings without case sensitivity.", "Porovná reťazce bez rozlišovania veľkosti písmen."],
  ["String.getBytes", "buffer, length", "Copies string characters into a byte buffer.", "Skopíruje znaky reťazca do bajtového buffera."],
  ["String.indexOf", "value, fromIndex", "Finds the first occurrence of a value.", "Nájde prvý výskyt hodnoty."],
  ["String.lastIndexOf", "value, fromIndex", "Finds the last occurrence of a value.", "Nájde posledný výskyt hodnoty."],
  ["String.remove", "index, count", "Removes characters from the string.", "Odstráni znaky z reťazca."],
  ["String.replace", "search, replace", "Replaces matching characters or substrings.", "Nahradí zodpovedajúce znaky alebo podreťazce."],
  ["String.reserve", "size", "Reserves memory for the string.", "Rezervuje pamäť pre reťazec."],
  ["String.setCharAt", "index, character", "Replaces a character at an index.", "Nahradí znak na zadanom indexe."],
  ["String.startsWith", "value", "Checks whether the string starts with a value.", "Overí, či reťazec začína zadanou hodnotou."],
  ["String.substring", "from, to", "Returns part of the string.", "Vráti časť reťazca."],
  ["String.toCharArray", "buffer, length", "Copies the string into a character array.", "Skopíruje reťazec do poľa znakov."],
  ["String.toInt", "", "Converts the string to an integer.", "Prevedie reťazec na celé číslo."],
  ["String.toFloat", "", "Converts the string to a floating-point number.", "Prevedie reťazec na desatinné číslo."],
  ["String.toDouble", "", "Converts the string to a double value.", "Prevedie reťazec na typ double."],
  ["String.isEmpty", "", "Checks whether the string is empty.", "Overí, či je reťazec prázdny."],
  ["String.trim", "", "Removes whitespace from both ends.", "Odstráni biele znaky zo začiatku a konca."]
].forEach(([name, args, en, sk]) => addFunction(name, "variables", args, { sk, en }, "Method"));

[
  ["Serial.begin", "baudRate", "Starts serial communication.", "Spustí sériovú komunikáciu."],
  ["Serial.end", "", "Disables serial communication.", "Ukončí sériovú komunikáciu."],
  ["Serial.available", "", "Returns the number of bytes waiting to be read.", "Vráti počet bajtov čakajúcich na čítanie."],
  ["Serial.availableForWrite", "", "Returns the available transmit-buffer space.", "Vráti voľné miesto vo vysielacom buffri."],
  ["Serial.find", "target", "Reads serial data until a target is found.", "Číta sériové dáta, kým nenájde hľadaný text."],
  ["Serial.findUntil", "target, terminator", "Reads until a target or terminator is found.", "Číta po nájdenie textu alebo ukončovacieho znaku."],
  ["Serial.flush", "", "Waits for outgoing serial data to finish.", "Počká na odoslanie čakajúcich dát."],
  ["Serial.parseFloat", "", "Reads the next valid floating-point number.", "Načíta ďalšie platné desatinné číslo."],
  ["Serial.parseInt", "", "Reads the next valid integer.", "Načíta ďalšie platné celé číslo."],
  ["Serial.peek", "", "Reads the next byte without removing it.", "Pozrie ďalší bajt bez jeho odstránenia."],
  ["Serial.print", "value", "Prints a value without a line break.", "Vypíše hodnotu bez nového riadka."],
  ["Serial.println", "value", "Prints a value followed by a line break.", "Vypíše hodnotu a nový riadok."],
  ["Serial.read", "", "Reads one incoming byte.", "Načíta jeden prijatý bajt."],
  ["Serial.readBytes", "buffer, length", "Reads bytes into a buffer.", "Načíta bajty do buffera."],
  ["Serial.readBytesUntil", "terminator, buffer, length", "Reads bytes up to a terminator.", "Načíta bajty po ukončovací znak."],
  ["Serial.readString", "", "Reads incoming data as a String.", "Načíta prijaté dáta ako String."],
  ["Serial.readStringUntil", "terminator", "Reads a String up to a terminator.", "Načíta String po ukončovací znak."],
  ["Serial.setTimeout", "milliseconds", "Sets the timeout for serial read operations.", "Nastaví časový limit sériového čítania."],
  ["Serial.write", "value", "Writes raw bytes to the serial port.", "Zapíše surové bajty do sériového portu."]
].forEach(([name, args, en, sk]) => addFunction(name, "serial", args, { sk, en }, "Method"));

[
  ["print", "value", "Formats and writes a value to a stream.", "Formátuje a vypíše hodnotu do streamu."],
  ["println", "value", "Writes a value and a line ending to a stream.", "Vypíše hodnotu a ukončenie riadka do streamu."],
  ["write", "value", "Writes raw bytes to a stream.", "Zapíše surové bajty do streamu."],
  ["available", "", "Returns bytes currently available to read.", "Vráti počet dostupných bajtov na čítanie."],
  ["read", "", "Reads one byte from a stream.", "Načíta jeden bajt zo streamu."],
  ["peek", "", "Reads the next byte without consuming it.", "Pozrie ďalší bajt bez jeho spotrebovania."],
  ["flush", "", "Waits for pending stream output to finish.", "Počká na dokončenie výstupu."],
  ["find", "target", "Reads a stream until the target is found.", "Číta stream po nájdenie hľadaného textu."],
  ["findUntil", "target, terminator", "Reads until the target or terminator appears.", "Číta po výskyt hľadaného alebo ukončovacieho textu."],
  ["parseInt", "", "Parses the next integer from a stream.", "Načíta celé číslo zo streamu."],
  ["parseFloat", "", "Parses the next decimal number from a stream.", "Načíta desatinné číslo zo streamu."],
  ["readBytes", "buffer, length", "Reads bytes into a buffer.", "Načíta bajty do buffera."],
  ["readBytesUntil", "terminator, buffer, length", "Reads bytes up to a terminator.", "Načíta bajty po ukončovací znak."],
  ["readString", "", "Reads stream data into a String.", "Načíta dáta zo streamu do String."],
  ["readStringUntil", "terminator", "Reads a String up to a terminator.", "Načíta String po ukončovací znak."],
  ["setTimeout", "milliseconds", "Sets a timeout for stream operations.", "Nastaví časový limit operácií streamu."]
].forEach(([name, args, en, sk]) => {
  addFunction(name, "communication", args, { sk, en }, "Method");
  addFunction(`Stream.${name}`, "communication", args, { sk, en }, "Method");
});

[
  ["SPI.begin", "", "Initializes the SPI bus.", "Inicializuje zbernicu SPI."],
  ["SPI.end", "", "Disables the SPI bus.", "Vypne zbernicu SPI."],
  ["SPI.beginTransaction", "settings", "Starts an SPI transaction with settings.", "Spustí SPI prenos s nastaveniami."],
  ["SPI.endTransaction", "", "Ends an SPI transaction.", "Ukončí SPI prenos."],
  ["SPI.transfer", "value", "Transfers one byte over SPI.", "Prenesie jeden bajt cez SPI."],
  ["SPI.transfer16", "value", "Transfers a 16-bit value over SPI.", "Prenesie 16-bitovú hodnotu cez SPI."],
  ["SPI.usingInterrupt", "interruptNumber", "Coordinates SPI access with an interrupt.", "Zosúladí SPI prístup s prerušením."],
  ["SPI.setBitOrder", "bitOrder", "Sets SPI bit order.", "Nastaví poradie bitov SPI."],
  ["SPI.setDataMode", "mode", "Sets SPI clock polarity and phase.", "Nastaví polaritu a fázu hodín SPI."],
  ["SPI.setClockDivider", "divider", "Sets the SPI clock divider.", "Nastaví delič frekvencie SPI."]
].forEach(([name, args, en, sk]) => addFunction(name, "communication", args, { sk, en }, "Method"));

[
  ["Wire.begin", "address", "Starts the I2C bus, optionally as a specified address.", "Spustí zbernicu I2C, prípadne so zadanou adresou."],
  ["Wire.setClock", "frequency", "Sets the I2C clock frequency.", "Nastaví frekvenciu hodín I2C."],
  ["Wire.beginTransmission", "address", "Begins an I2C transmission to a device.", "Začne I2C prenos na zariadenie."],
  ["Wire.endTransmission", "stop", "Ends an I2C transmission and reports status.", "Ukončí I2C prenos a vráti stav."],
  ["Wire.requestFrom", "address, quantity", "Requests bytes from an I2C device.", "Vyžiada bajty zo zariadenia I2C."],
  ["Wire.write", "value", "Queues data for I2C transmission.", "Pridá dáta do I2C prenosu."],
  ["Wire.available", "", "Returns bytes available from the I2C device.", "Vráti počet dostupných bajtov zo zariadenia I2C."],
  ["Wire.read", "", "Reads one received I2C byte.", "Načíta jeden prijatý bajt I2C."],
  ["Wire.onReceive", "handler", "Registers an I2C receive callback.", "Zaregistruje obsluhu prijatých dát I2C."],
  ["Wire.onRequest", "handler", "Registers an I2C request callback.", "Zaregistruje obsluhu požiadavky I2C."],
  ["Wire.setWireTimeout", "timeout, resetOnTimeout", "Sets the I2C timeout.", "Nastaví časový limit I2C."],
  ["Wire.getWireTimeoutFlag", "", "Checks whether an I2C timeout occurred.", "Overí, či nastal časový limit I2C."],
  ["Wire.clearWireTimeoutFlag", "", "Clears the I2C timeout flag.", "Vymaže príznak časového limitu I2C."]
].forEach(([name, args, en, sk]) => addFunction(name, "communication", args, { sk, en }, "Method"));

[
  ["Keyboard.begin", "", "Starts USB keyboard emulation.", "Spustí emuláciu USB klávesnice."],
  ["Keyboard.end", "", "Stops USB keyboard emulation.", "Zastaví emuláciu USB klávesnice."],
  ["Keyboard.press", "key", "Holds a key down.", "Podrží kláves stlačený."],
  ["Keyboard.release", "key", "Releases a key.", "Uvoľní kláves."],
  ["Keyboard.releaseAll", "", "Releases all held keys.", "Uvoľní všetky stlačené klávesy."],
  ["Keyboard.write", "character", "Types a character over USB.", "Napíše znak cez USB."],
  ["Mouse.begin", "", "Starts USB mouse emulation.", "Spustí emuláciu USB myši."],
  ["Mouse.end", "", "Stops USB mouse emulation.", "Zastaví emuláciu USB myši."],
  ["Mouse.click", "button", "Clicks a mouse button.", "Klikne tlačidlom myši."],
  ["Mouse.move", "x, y, wheel", "Moves the emulated mouse.", "Posunie emulovanú myš."],
  ["Mouse.press", "button", "Holds a mouse button down.", "Podrží tlačidlo myši stlačené."],
  ["Mouse.release", "button", "Releases a mouse button.", "Uvoľní tlačidlo myši."],
  ["Mouse.isPressed", "button", "Checks whether a mouse button is pressed.", "Overí, či je tlačidlo myši stlačené."]
].forEach(([name, args, en, sk]) => addFunction(name, "usb", args, { sk, en }, "Method"));

[
  ["WiFi.begin", "ssid, password", "Connects to a Wi-Fi network.", "Pripojí sa k Wi-Fi sieti."],
  ["WiFi.disconnect", "", "Disconnects from the current Wi-Fi network.", "Odpojí sa od aktuálnej Wi-Fi siete."],
  ["WiFi.status", "", "Returns the current Wi-Fi connection status.", "Vráti stav Wi-Fi pripojenia."],
  ["WiFi.localIP", "", "Returns the local IP address.", "Vráti lokálnu IP adresu."],
  ["WiFi.macAddress", "", "Returns the device MAC address.", "Vráti MAC adresu zariadenia."],
  ["WiFi.hostname", "hostname", "Sets or returns the network host name.", "Nastaví alebo vráti názov hostiteľa."],
  ["WiFi.scanNetworks", "", "Scans for nearby Wi-Fi networks.", "Vyhľadá dostupné Wi-Fi siete."],
  ["WiFi.SSID", "network", "Returns the SSID of a network.", "Vráti názov SSID siete."],
  ["WiFi.RSSI", "network", "Returns the signal strength of a network.", "Vráti silu signálu siete."],
  ["WiFi.encryptionType", "network", "Returns the network encryption type.", "Vráti typ zabezpečenia siete."],
  ["IPAddress", "address", "Creates an IP address value.", "Vytvorí hodnotu IP adresy."],
  ["WiFiClient.connect", "host, port", "Connects a client to a server.", "Pripojí klienta k serveru."],
  ["WiFiClient.connected", "", "Checks whether the client is connected.", "Overí, či je klient pripojený."],
  ["WiFiClient.remoteIP", "", "Returns the remote peer IP address.", "Vráti vzdialenú IP adresu."],
  ["WiFiClient.remotePort", "", "Returns the remote peer port.", "Vráti vzdialený port."],
  ["WiFiClient.setNoDelay", "noDelay", "Controls TCP no-delay behavior.", "Nastaví správanie TCP bez oneskorenia."],
  ["WiFiClient.stop", "", "Closes the client connection.", "Ukončí pripojenie klienta."],
  ["WiFiClient.available", "", "Returns received bytes ready to read.", "Vráti počet prijatých bajtov na čítanie."],
  ["WiFiClient.read", "", "Reads data from the client connection.", "Načíta dáta z pripojenia klienta."],
  ["WiFiClient.peek", "", "Reads the next byte without consuming it.", "Pozrie ďalší bajt bez jeho spotrebovania."],
  ["WiFiClient.flush", "", "Waits for outgoing client data to finish.", "Počká na odoslanie dát klienta."],
  ["WiFiClient.write", "data", "Writes data to the client connection.", "Zapíše dáta do pripojenia klienta."],
  ["WiFiClient.print", "value", "Prints data to the client connection.", "Vypíše dáta do pripojenia klienta."],
  ["WiFiClient.println", "value", "Prints data and a line ending to the client.", "Vypíše dáta a nový riadok klientovi."],
  ["WiFiServer.begin", "", "Starts the Wi-Fi server.", "Spustí Wi-Fi server."],
  ["WiFiServer.available", "", "Returns a client waiting for the server.", "Vráti klienta čakajúceho na server."],
  ["WiFiServer.accept", "", "Accepts a pending client connection.", "Prijme čakajúce pripojenie klienta."],
  ["WiFiServer.end", "", "Stops the Wi-Fi server.", "Zastaví Wi-Fi server."],
  ["WiFiUDP.begin", "port", "Starts UDP listening on a port.", "Spustí UDP počúvanie na porte."],
  ["WiFiUDP.parsePacket", "", "Checks for an incoming UDP packet.", "Overí prichádzajúci UDP paket."],
  ["WiFiUDP.available", "", "Returns the bytes remaining in a received packet.", "Vráti počet zostávajúcich bajtov v pakete."],
  ["WiFiUDP.beginPacket", "host, port", "Starts a UDP packet for a destination.", "Začne UDP paket pre cieľovú adresu."],
  ["WiFiUDP.endPacket", "", "Sends the prepared UDP packet.", "Odošle pripravený UDP paket."],
  ["WiFiUDP.write", "data", "Writes data into the outgoing UDP packet.", "Zapíše dáta do odosielaného UDP paketu."],
  ["WiFiUDP.read", "buffer, length", "Reads incoming UDP packet data.", "Načíta dáta z prichádzajúceho UDP paketu."],
  ["WiFiUDP.remoteIP", "", "Returns the sender IP address.", "Vráti IP adresu odosielateľa."],
  ["WiFiUDP.remotePort", "", "Returns the sender port.", "Vráti port odosielateľa."],
  ["WiFiUDP.stop", "", "Stops UDP listening.", "Ukončí UDP počúvanie."],
  ["IPAddress.toString", "", "Formats an IP address as text.", "Prevedie IP adresu na text."],
  ["IPAddress.fromString", "address", "Parses a textual IP address.", "Načíta IP adresu z textu."]
].forEach(([name, args, en, sk]) => addFunction(name, "wifi", args, { sk, en }, name.split(".").length > 1 ? "Method" : "Class"));

[
  ["Serial", "Serial communication object.", "Objekt sériovej komunikácie."],
  ["SPI", "SPI communication object; board and library support varies.", "Objekt komunikácie SPI; podpora závisí od dosky a knižnice."],
  ["Wire", "I2C communication object.", "Objekt komunikácie I2C."],
  ["Stream", "Base class for byte streams.", "Základná trieda pre dátové streamy."],
  ["Print", "Base class for formatted output.", "Základná trieda pre formátovaný výstup."],
  ["Keyboard", "USB keyboard API; supported boards only.", "USB klávesnica; len na podporovaných doskách."],
  ["Mouse", "USB mouse API; supported boards only.", "USB myš; len na podporovaných doskách."],
  ["WiFi", "Wi-Fi API; requires a compatible board/library.", "Wi-Fi API; vyžaduje kompatibilnú dosku alebo knižnicu."],
  ["WiFiClient", "Wi-Fi TCP client; board/library dependent.", "Wi-Fi TCP klient; závisí od dosky alebo knižnice."],
  ["WiFiServer", "Wi-Fi TCP server; board/library dependent.", "Wi-Fi TCP server; závisí od dosky alebo knižnice."],
  ["WiFiUDP", "Wi-Fi UDP API; board/library dependent.", "Wi-Fi UDP API; závisí od dosky alebo knižnice."]
].forEach(([name, en, sk]) => {
  const category = name.startsWith("WiFi") ? "wifi" : name === "Keyboard" || name === "Mouse" ? "usb" : "communication";
  catalog.push({
    name,
    category,
    kind: category === "wifi" || category === "usb" ? "Board API" : "Class",
    signature: name,
    description: { sk, en },
    snippet: `${name}.`
  });
});

const existingNames = new Set(globalThis.arduinoSuggestions.map(item => `${item.category}:${item.name}`));
globalThis.arduinoSuggestions.push(...catalog.filter(item => !existingNames.has(`${item.category}:${item.name}`)));
