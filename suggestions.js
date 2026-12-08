globalThis.arduinoSuggestions = [
  {
    name: "setup",
    category: "basics",
    signature: "void setup()",
    description: {
      sk: "Spustí sa raz pri zapnutí alebo reštarte dosky.",
      en: "Runs once when the board starts or resets."
    },
    snippet: "void setup() {\n  ${1:// inicializácia}\n}"
  },
  {
    name: "loop",
    category: "basics",
    signature: "void loop()",
    description: {
      sk: "Opakuje sa počas behu programu.",
      en: "Repeats while the program is running."
    },
    snippet: "void loop() {\n  ${1:// hlavný program}\n}"
  },
  {
    name: "if",
    category: "basics",
    signature: "if (podmienka)",
    description: {
      sk: "Vykoná kód, keď je podmienka pravdivá.",
      en: "Runs code when the condition is true."
    },
    snippet: "if (${1:condition}) {\n  ${2:// kód}\n}"
  },
  {
    name: "for",
    category: "basics",
    signature: "for (inicializácia; podmienka; krok)",
    description: {
      sk: "Opakuje blok kódu s počítadlom.",
      en: "Repeats a block of code using a counter."
    },
    snippet: "for (int ${1:i} = 0; ${1:i} < ${2:count}; ${1:i}++) {\n  ${3:// kód}\n}"
  },
  {
    name: "pinMode",
    category: "pins",
    signature: "pinMode(pin, INPUT | OUTPUT | INPUT_PULLUP)",
    description: {
      sk: "Nastaví pin ako vstup alebo výstup.",
      en: "Sets a pin as an input or output."
    },
    snippet: "pinMode(${1:pin}, ${2:OUTPUT});"
  },
  {
    name: "digitalWrite",
    category: "pins",
    signature: "digitalWrite(pin, HIGH | LOW)",
    description: {
      sk: "Nastaví digitálny výstup na HIGH alebo LOW.",
      en: "Sets a digital output to HIGH or LOW."
    },
    snippet: "digitalWrite(${1:pin}, ${2:HIGH});"
  },
  {
    name: "digitalRead",
    category: "pins",
    signature: "digitalRead(pin)",
    description: {
      sk: "Prečíta digitálnu hodnotu pinu.",
      en: "Reads the digital value of a pin."
    },
    snippet: "digitalRead(${1:pin})"
  },
  {
    name: "analogRead",
    category: "analog",
    signature: "analogRead(pin)",
    description: {
      sk: "Prečíta analógovú hodnotu (typicky 0 až 1023).",
      en: "Reads an analog value (typically 0 to 1023)."
    },
    snippet: "analogRead(${1:A0})"
  },
  {
    name: "analogWrite",
    category: "analog",
    signature: "analogWrite(pin, value)",
    description: {
      sk: "Nastaví PWM výstup, zvyčajne hodnotou 0 až 255.",
      en: "Sets a PWM output, usually with a value from 0 to 255."
    },
    snippet: "analogWrite(${1:pin}, ${2:value});"
  },
  {
    name: "delay",
    category: "timing",
    signature: "delay(milliseconds)",
    description: {
      sk: "Pozastaví program na zadaný počet milisekúnd.",
      en: "Pauses the program for the given number of milliseconds."
    },
    snippet: "delay(${1:1000});"
  },
  {
    name: "millis",
    category: "timing",
    signature: "millis()",
    description: {
      sk: "Vráti čas od spustenia programu v milisekundách.",
      en: "Returns milliseconds elapsed since the program started."
    },
    snippet: "millis()"
  },
  {
    name: "Serial.begin",
    category: "serial",
    signature: "Serial.begin(baudRate)",
    description: {
      sk: "Spustí sériovú komunikáciu; obvykle patrí do setup().",
      en: "Starts serial communication; usually belongs in setup()."
    },
    snippet: "Serial.begin(${1:9600});"
  },
  {
    name: "Serial.print",
    category: "serial",
    signature: "Serial.print(value)",
    description: {
      sk: "Vypíše hodnotu do sériového monitora bez nového riadka.",
      en: "Prints a value to the serial monitor without a newline."
    },
    snippet: "Serial.print(${1:value});"
  },
  {
    name: "Serial.println",
    category: "serial",
    signature: "Serial.println(value)",
    description: {
      sk: "Vypíše hodnotu do sériového monitora a pridá nový riadok.",
      en: "Prints a value to the serial monitor and adds a newline."
    },
    snippet: "Serial.println(${1:value});"
  },
  {
    name: "LED blink",
    category: "components",
    signature: "LED na pine 13",
    description: {
      sk: "Základná šablóna na blikanie LED.",
      en: "A basic template for blinking an LED."
    },
    snippet: "const int ledPin = ${1:13};\n\nvoid setup() {\n  pinMode(ledPin, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(ledPin, HIGH);\n  delay(${2:1000});\n  digitalWrite(ledPin, LOW);\n  delay(${2:1000});\n}"
  },
  {
    name: "button LED",
    category: "components",
    signature: "Tlačidlo + LED",
    description: {
      sk: "Rozsvieti LED po stlačení tlačidla.",
      en: "Turns an LED on while a button is pressed."
    },
    snippet: "const int buttonPin = ${1:2};\nconst int ledPin = ${2:13};\n\nvoid setup() {\n  pinMode(buttonPin, INPUT_PULLUP);\n  pinMode(ledPin, OUTPUT);\n}\n\nvoid loop() {\n  int pressed = digitalRead(buttonPin) == LOW;\n  digitalWrite(ledPin, pressed ? HIGH : LOW);\n}"
  },
  {
    name: "on/off switch",
    category: "components",
    signature: "digitalRead(switchPin)",
    description: {
      sk: "Ovláda výstup podľa polohy vypínača.",
      en: "Controls an output based on the switch position."
    },
    snippet: "const int switchPin = ${1:2};\nconst int outputPin = ${2:13};\n\nvoid setup() {\n  pinMode(switchPin, INPUT_PULLUP);\n  pinMode(outputPin, OUTPUT);\n}\n\nvoid loop() {\n  bool isOn = digitalRead(switchPin) == LOW;\n  digitalWrite(outputPin, isOn ? HIGH : LOW);\n}"
  },
  {
    name: "RGB LED",
    category: "components",
    signature: "RGB LED (červená, zelená, modrá)",
    description: {
      sk: "Nastaví farbu RGB LED cez tri PWM piny.",
      en: "Sets an RGB LED color using three PWM pins."
    },
    snippet: "const int redPin = ${1:9};\nconst int greenPin = ${2:10};\nconst int bluePin = ${3:11};\n\nvoid setup() {\n  pinMode(redPin, OUTPUT);\n  pinMode(greenPin, OUTPUT);\n  pinMode(bluePin, OUTPUT);\n}\n\nvoid loop() {\n  analogWrite(redPin, ${4:255});\n  analogWrite(greenPin, ${5:0});\n  analogWrite(bluePin, ${6:0});\n}"
  },
  {
    name: "piezo tone",
    category: "components",
    signature: "tone(pin, frequency)",
    description: {
      sk: "Prehrá tón cez piezo bzučiak.",
      en: "Plays a tone through a piezo buzzer."
    },
    snippet: "tone(${1:8}, ${2:440});\ndelay(${3:500});\nnoTone(${1:8});"
  },
  {
    name: "potentiometer",
    category: "components",
    signature: "analogRead(A0)",
    description: {
      sk: "Načíta potenciometer a vypíše jeho hodnotu.",
      en: "Reads a potentiometer and prints its value."
    },
    snippet: "int value = analogRead(${1:A0});\nSerial.println(value);"
  },
  {
    name: "ultrasonic distance",
    category: "components",
    signature: "Trig + Echo",
    description: {
      sk: "Vzor na meranie vzdialenosti ultrazvukovým senzorom.",
      en: "Example distance measurement with an ultrasonic sensor."
    },
    snippet: "const int trigPin = ${1:9};\nconst int echoPin = ${2:10};\n\nvoid setup() {\n  pinMode(trigPin, OUTPUT);\n  pinMode(echoPin, INPUT);\n  Serial.begin(${3:9600});\n}\n\nvoid loop() {\n  digitalWrite(trigPin, LOW);\n  delayMicroseconds(2);\n  digitalWrite(trigPin, HIGH);\n  delayMicroseconds(10);\n  digitalWrite(trigPin, LOW);\n  long duration = pulseIn(echoPin, HIGH);\n  float distanceCm = duration * 0.0343 / 2;\n  Serial.println(distanceCm);\n  delay(${4:100});\n}"
  }
];
