// aqui coloquei as referências dos elementos do visor
const prevEl = document.getElementById("prev");
const currentEl = document.getElementById("current");

// aqui coloquei o “estado” da calculadora (o que ela guarda)
let current = "0";
let previous = "";
let operator = null;
let justCalculated = false;

// aqui criei uma função para atualizar o visor
function updateDisplay() {
  currentEl.textContent = formatNumber(current);
  prevEl.textContent = previous;
}

// aqui criei um formatador simples (para ficar bonito com vírgula)
function formatNumber(value) {
  // aqui tratei o caso de número sendo digitado com vírgula
  const normalized = value.replace(",", ".");
  if (normalized === "" || normalized === "-" || isNaN(Number(normalized))) return value;

  const num = Number(normalized);

  // aqui limitei a um tamanho “saudável” no visor
  const text = num.toLocaleString("pt-BR", { maximumFractionDigits: 10 });

  return text.length > 14 ? num.toExponential(6) : text;
}

// aqui criei um helper para converter string com vírgula em número
function toNumber(value) {
  return Number(value.replace(",", "."));
}

// aqui criei a função de limpar tudo
function clearAll() {
  current = "0";
  previous = "";
  operator = null;
  justCalculated = false;
  updateDisplay();
}

// aqui criei a função para apagar 1 caractere
function backspace() {
  if (justCalculated) return; // aqui evito apagar resultado recém-calculado

  if (current.length <= 1) {
    current = "0";
  } else {
    current = current.slice(0, -1);
  }
  updateDisplay();
}

// aqui criei a função para adicionar números
function addNumber(n) {
  if (justCalculated) {
    // aqui reinicio após um "="
    current = "0";
    justCalculated = false;
  }

  // aqui evito “0000”
  if (current === "0") current = n;
  else current += n;

  updateDisplay();
}

// aqui criei a função para adicionar ponto/vírgula
function addDot() {
  if (justCalculated) {
    current = "0";
    justCalculated = false;
  }

  // aqui evito duas vírgulas
  if (current.includes(",")) return;

  current += ",";
  updateDisplay();
}

// aqui criei a função para escolher operador (+ - * /)
function chooseOperator(op) {
  if (operator && previous && current !== "0") {
    // aqui faço cálculo encadeado (ex: 2 + 3 + 4)
    calculate();
  }

  operator = op;
  previous = `${formatNumber(current)} ${symbol(op)}`;
  current = "0";
  justCalculated = false;
  updateDisplay();
}

// aqui troco o símbolo interno por um bonitinho
function symbol(op) {
  if (op === "/") return "÷";
  if (op === "*") return "×";
  if (op === "-") return "−";
  return "+";
}

// aqui criei a função de porcentagem (modo simples: current vira current/100)
function percent() {
  const num = toNumber(current);
  const result = num / 100;
  current = String(result).replace(".", ",");
  updateDisplay();
}

// aqui criei a função de cálculo
function calculate() {
  if (!operator) return;

  const a = previous.split(" ")[0]; // aqui pego o número “anterior” do texto
  const prevNum = toNumber(a.replace(/\./g, "")); // remove separadores

  const currNum = toNumber(current);

  let result;

  if (operator === "+") result = prevNum + currNum;
  if (operator === "-") result = prevNum - currNum;
  if (operator === "*") result = prevNum * currNum;
  if (operator === "/") result = currNum === 0 ? NaN : prevNum / currNum;

  // aqui trato divisão por zero
  if (Number.isNaN(result)) {
    current = "Erro";
  } else {
    current = String(result).replace(".", ",");
  }

  previous = "";
  operator = null;
  justCalculated = true;
  updateDisplay();
}

// aqui conectei o clique de todos os botões em um único listener (mais limpo)
document.querySelector(".keys").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  // aqui tratei botões numéricos
  if (btn.dataset.number) {
    addNumber(btn.dataset.number);
    return;
  }

  // aqui tratei operadores
  if (btn.dataset.op) {
    chooseOperator(btn.dataset.op);
    return;
  }

  // aqui tratei ações especiais
  const action = btn.dataset.action;

  if (action === "clear") clearAll();
  if (action === "backspace") backspace();
  if (action === "dot") addDot();
  if (action === "percent") percent();
  if (action === "equals") calculate();
});

// aqui iniciei o visor
updateDisplay();