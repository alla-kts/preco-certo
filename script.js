const form = document.querySelector("#priceForm");
const totalCostInput = document.querySelector("#totalCost");
const quantityInput = document.querySelector("#quantity");
const desiredProfitInput = document.querySelector("#desiredProfit");
const desiredMarginInput = document.querySelector("#desiredMargin");
const profitField = document.querySelector("#profitField");
const marginField = document.querySelector("#marginField");
const methodButtons = document.querySelectorAll(".method-button");
const errorMessage = document.querySelector("#errorMessage");
const priceResult = document.querySelector("#priceResult");
const resultCaption = document.querySelector("#resultCaption");
const resultDetails = document.querySelector("#resultDetails");
const unitCostResult = document.querySelector("#unitCostResult");
const profitResult = document.querySelector("#profitResult");

let calculationMethod = "profit";

const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL"
});

function parseBrazilianNumber(value) {
  const normalized = String(value).trim().replace(/\s/g, "");

  if (normalized === "") return NaN;

  const parsed = normalized.includes(",")
    ? normalized.replace(/\./g, "").replace(",", ".")
    : normalized;

  return Number(parsed);
}

function showError(message) {
  errorMessage.textContent = message;
  resultDetails.hidden = true;
  priceResult.textContent = "—";
  resultCaption.textContent = "Confira os dados informados.";
}

function clearError() {
  errorMessage.textContent = "";
}

function selectMethod(method) {
  calculationMethod = method;
  profitField.hidden = method !== "profit";
  marginField.hidden = method !== "margin";

  methodButtons.forEach((button) => {
    const selected = button.dataset.method === method;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });

  clearError();
}

methodButtons.forEach((button) => {
  button.addEventListener("click", () => selectMethod(button.dataset.method));
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearError();

  const totalCost = parseBrazilianNumber(totalCostInput.value);
  const quantity = Number(quantityInput.value);

  if (!Number.isFinite(totalCost) || totalCost <= 0) {
    showError("Informe um custo total válido e maior que zero.");
    totalCostInput.focus();
    return;
  }

  if (!Number.isInteger(quantity) || quantity <= 0) {
    showError("Informe uma quantidade inteira maior que zero.");
    quantityInput.focus();
    return;
  }

  const unitCost = totalCost / quantity;
  let suggestedPrice;
  let profitPerUnit;

  if (calculationMethod === "profit") {
    const desiredProfit = parseBrazilianNumber(desiredProfitInput.value);

    if (!Number.isFinite(desiredProfit) || desiredProfit < 0) {
      showError("Informe um lucro desejado válido. Ele não pode ser negativo.");
      desiredProfitInput.focus();
      return;
    }

    profitPerUnit = desiredProfit;
    suggestedPrice = unitCost + desiredProfit;
  } else {
    const margin = Number(desiredMarginInput.value);

    if (!Number.isFinite(margin) || margin < 0 || margin >= 100) {
      showError("Informe uma margem entre 0% e menos de 100%.");
      desiredMarginInput.focus();
      return;
    }

    suggestedPrice = unitCost / (1 - margin / 100);
    profitPerUnit = suggestedPrice - unitCost;
  }

  // Valores apresentados são arredondados para centavos.
  const roundedPrice = Math.round((suggestedPrice + Number.EPSILON) * 100) / 100;
  const roundedProfit = Math.round((profitPerUnit + Number.EPSILON) * 100) / 100;
  const roundedUnitCost = Math.round((unitCost + Number.EPSILON) * 100) / 100;

  priceResult.textContent = currency.format(roundedPrice);
  unitCostResult.textContent = currency.format(roundedUnitCost);
  profitResult.textContent = currency.format(roundedProfit);
  resultCaption.textContent = "Este é o preço estimado para cada unidade.";
  resultDetails.hidden = false;
});

form.addEventListener("reset", () => {
  window.setTimeout(() => {
    selectMethod("profit");
    clearError();
    priceResult.textContent = "R$ 0,00";
    resultCaption.textContent = "Preencha os dados ao lado e toque em calcular.";
    resultDetails.hidden = true;
  }, 0);
});

// Permite usar vírgula ou ponto nos campos monetários.
[totalCostInput, desiredProfitInput].forEach((input) => {
  input.addEventListener("input", clearError);
});
