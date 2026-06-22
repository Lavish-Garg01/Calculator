const display = document.getElementById('display');
const history = document.getElementById('history');
const keys = document.getElementById('keys');

const MAX_DIGITS = 12;
const KEY_OPERATORS = { '+': '+', '-': '−', '*': '×', '/': '÷' };

let currentInput = '0';   // value currently shown / being typed
let previousInput = '';   // left-hand operand once an operator is chosen
let operator = null;      // '+', '−', '×', '÷'
let shouldResetDisplay = false; // true right after an operator or "="

/* ---------- rendering ---------- */

function updateDisplay() {
  display.textContent = currentInput;
  history.textContent = operator ? `${previousInput} ${operator}` : '\u00A0';
}

/* ---------- state helpers ---------- */

function resetAll() {
  currentInput = '0';
  previousInput = '';
  operator = null;
  shouldResetDisplay = false;
}

function clearIfError() {
  if (currentInput === 'Error') resetAll();
}

/* ---------- input handlers ---------- */

function inputDigit(digit) {
  clearIfError();

  if (shouldResetDisplay) {
    currentInput = digit;
    shouldResetDisplay = false;
  } else if (currentInput === '0') {
    currentInput = digit; // no leading zeros, e.g. "0" + "5" -> "5", not "05"
  } else if (currentInput.replace(/[-.]/g, '').length < MAX_DIGITS) {
    currentInput += digit; // ignore extra digits past the display limit
  }

  updateDisplay();
}

function inputDecimal() {
  clearIfError();

  if (shouldResetDisplay) {
    currentInput = '0.';
    shouldResetDisplay = false;
    updateDisplay();
    return;
  }

  if (!currentInput.includes('.')) {
    currentInput += '.'; // block a second decimal point
    updateDisplay();
  }
}

function chooseOperator(op) {
  clearIfError();

  if (operator !== null && !shouldResetDisplay) {
    compute(); // chain calculations, e.g. 4 + 5 + 6 =
  }

  previousInput = currentInput;
  operator = op;
  shouldResetDisplay = true;
  updateDisplay();
}

function compute() {
  const prev = parseFloat(previousInput);
  const curr = parseFloat(currentInput);
  if (Number.isNaN(prev) || Number.isNaN(curr)) return;

  let result;
  switch (operator) {
    case '+':
      result = prev + curr;
      break;
    case '−':
      result = prev - curr;
      break;
    case '×':
      result = prev * curr;
      break;
    case '÷':
      if (curr === 0) {
        currentInput = 'Error';
        previousInput = '';
        operator = null;
        return;
      }
      result = prev / curr;
      break;
    default:
      return;
  }

  // tidy up floating point artifacts, e.g. 0.1 + 0.2 -> 0.30000000000000004
  result = Math.round((result + Number.EPSILON) * 1e10) / 1e10;

  currentInput = result.toString().slice(0, MAX_DIGITS + 2);
  previousInput = '';
  operator = null;
}

function equals() {
  if (operator === null) return;

  const expression = `${previousInput} ${operator} ${currentInput} =`;
  compute();
  updateDisplay();

  if (currentInput !== 'Error') {
    history.textContent = expression;
  }
  shouldResetDisplay = true;
}

function backspace() {
  if (currentInput === 'Error' || shouldResetDisplay) return;
  currentInput = currentInput.length > 1 ? currentInput.slice(0, -1) : '0';
  updateDisplay();
}

function percent() {
  clearIfError();
  currentInput = (parseFloat(currentInput) / 100).toString();
  updateDisplay();
}

function clearAll() {
  resetAll();
  updateDisplay();
}

/* ---------- events ---------- */

keys.addEventListener('click', (event) => {
  const button = event.target.closest('.key');
  if (!button) return;

  const { num, action, op } = button.dataset;

  if (num !== undefined) inputDigit(num);
  else if (op !== undefined) chooseOperator(op);
  else if (action === 'decimal') inputDecimal();
  else if (action === 'equals') equals();
  else if (action === 'backspace') backspace();
  else if (action === 'percent') percent();
  else if (action === 'clear') clearAll();
});

window.addEventListener('keydown', (event) => {
  const { key } = event;

  if (key >= '0' && key <= '9') inputDigit(key);
  else if (key === '.') inputDecimal();
  else if (KEY_OPERATORS[key]) chooseOperator(KEY_OPERATORS[key]);
  else if (key === 'Enter' || key === '=') { event.preventDefault(); equals(); }
  else if (key === 'Backspace') backspace();
  else if (key === 'Escape') clearAll();
  else if (key === '%') percent();
});

updateDisplay();