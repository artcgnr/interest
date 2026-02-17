const tableReport = document.getElementById("tableBody");
const loandateInput = document.getElementById("loandate");
const paidupInput = document.getElementById("paidup");
const uptoInput = document.getElementById("upto");
const amountInput = document.getElementById("amount");
const calculateBtn = document.getElementById("calculateBtn");
const loanno = document.getElementById("pledgeno");

const totalnumday = document.getElementById("totalnumdays")

const messageContainer = document.getElementById("messageContainer");

const penalintAmount = document.getElementById("penalinterst");
const receivdtAmtEl = document.getElementById("receiptAmt");

const todayKey = new Date().toISOString().split("T")[0];


calculateBtn.addEventListener("click", () => {
    const loandate = loandateInput.value;
    const paidup = paidupInput.value;
    const upto = uptoInput.value || paidup;
    const pledge = loanno.value;
    const amount = parseFloat(amountInput.value);

    if (!loandate || !paidup || !amount || !pledge) {
        messageContainer.innerHTML = `<p class="error-message">Fil required fields</p>`;
        setTimeout(() => {
            messageContainer.innerHTML = "";
        }, 3000);

        return;
    }
    const loanToUpToDiff = getDateDifferencetotalDays(loandate, todayKey);
    const loanToUpToDiff2 = getDateDifferencetotalDays(loandate, upto);

    let daysDiff;
    if (loanToUpToDiff < 7) {
        daysDiff = 7; //  show 7 
    } else {
        daysDiff = getDateDifferenceInDays(paidup, todayKey);
    }
    totalnumday.innerText = `${daysDiff}`;

    let days;
    if (loanToUpToDiff2 < 7) {
        days = 7; //   paidup to upTo is < 7
    } else {
        days = getDateDifferenceInDays(paidup, upto);
    }

    const scheme = getScheme(loandate);
    const interestRate = getInterestRate(scheme, daysDiff);
    const penalRate = getPenalRate(scheme, daysDiff);
    const interest = getInterest(amount, days, interestRate);
    const penal = getPenal(amount, days, penalRate);
    const totalInterest = interest + penal;
    const totalAmount = amount + totalInterest;

    penalintAmount.value = penal;
    receivdtAmtEl.value = penal.toFixed(2);

    calculatedValues.scheme = scheme;
    calculatedValues.penalRate = penalRate;
    calculatedValues.penal = penal;
    calculatedValues.days = days;

    tableReport.innerHTML = `
        <tr>
            <td>${scheme}</td>
            <td>${days}</td>
            <td>${interestRate}%</td>
            <td>${penalRate}%</td>
            <td>${interest.toFixed(2)}</td>
            <td>${penal.toFixed(2)}</td>
            <td>${totalInterest.toFixed(2)}</td>
            <td>${totalAmount.toFixed(2)}</td>
        </tr>
    `;

});
export const calculatedValues = {
    scheme: null,
    penalRate: null,
    penal: null,
    days: null,
};

// Scheme determination
function getScheme(dateString) {
    const date = new Date(dateString);
    const gDate = new Date('2023-02-15');
    const hDate = new Date('2023-05-22');
    const iDate = new Date('2026-02-01');

    if (date < gDate) return 'G';
    else if (date >= gDate && date < hDate) return 'H';
    else if (date >= hDate && date < iDate) return 'I';
    else return 'GLD';
}

// Days calculation
function getDateDifferenceInDays(fromDateStr, toDateStr) {
    const fromDate = new Date(fromDateStr);
    const toDate = new Date(toDateStr);
    if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) return 0;
    const diffTime = Math.abs(toDate - fromDate);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}
function getDateDifferencetotalDays(fromDateStr, toDateStr) {
    const fromDate = new Date(fromDateStr);
    const toDate = new Date(toDateStr);
    if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) return 0;
    const diffTime = Math.abs(toDate - fromDate);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

// Rates
const interestRates = {
    G: [{ days: 31, rate: 15 }, { days: 62, rate: 18 }, { days: Infinity, rate: 20 }],
    H: [{ days: 31, rate: 16 }, { days: 62, rate: 18 }, { days: Infinity, rate: 20 }],
    I: [{ days: 62, rate: 18 }, { days: 93, rate: 20 }, { days: Infinity, rate: 20 }],
    GLD: [{ days: 31, rate: 18 }, { days: 61, rate: 20 }, { days: Infinity, rate: 20 }]
};

const penalRates = {
    G: [{ days: 93, rate: 0 }, { days: 275, rate: 4 }, { days: 365, rate: 6 }, { days: Infinity, rate: 8 }],
    H: [{ days: 93, rate: 0 }, { days: 275, rate: 4 }, { days: 365, rate: 6 }, { days: Infinity, rate: 8 }],
    I: [{ days: 93, rate: 0 }, { days: 275, rate: 4 }, { days: 365, rate: 6 }, { days: Infinity, rate: 8 }],
    GLD: [{ days: 61, rate: 0 }, { days: 92, rate: 2 }, { days: 275, rate: 4 }, { days: 365, rate: 6 }, { days: Infinity, rate: 8 }]
};

function getInterestRate(scheme, days) {
    const brackets = interestRates[scheme] || [];
    for (let bracket of brackets) {
        if (days <= bracket.days) return bracket.rate;
    }
    return 0;
}

function getPenalRate(scheme, days) {
    const brackets = penalRates[scheme] || [];
    for (let bracket of brackets) {
        if (days <= bracket.days) return bracket.rate;
    }
    return 0;
}

function getInterest(amount, days, rate) {
    if (!amount || !days || !rate) return 0;
    return Math.round((amount * rate * days) / (100 * 365));
}

function getPenal(amount, days, rate) {
    if (!amount || !days || !rate) return 0;
    return Math.round((amount * rate * days) / (100 * 365));
}


