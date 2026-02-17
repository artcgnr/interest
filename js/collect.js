import { database, ref, push } from "./database.js";
import { calculatedValues } from './cal.js';
import { checkAndSetBranchName, getCurrentDate, settingsLinkOff,  balanceLinkOff } from './utils.js';

document.addEventListener("DOMContentLoaded", () => {
  checkAndSetBranchName();
  settingsLinkOff();
  balanceLinkOff();
  updateReceivedAmount();
  
  discountEl.addEventListener("input", updateReceivedAmount);
  penalintAmount.addEventListener("input", updateReceivedAmount);
});

const penalintAmount = document.getElementById("penalinterst");
const penalint_form = document.getElementById("penalint_form");
const discountEl = document.getElementById("discount");
const receivdtAmtEl = document.getElementById("receiptAmt");
const paymode = document.getElementById("pay_mode");

const pledgeNo = document.getElementById("pledgeno");
const loandateInput = document.getElementById("loandate");
const paidupInput = document.getElementById("paidup");
const uptoInput = document.getElementById("upto");
const amountInput = document.getElementById("amount");
const branchid = document.getElementById("hidbranchName");
const remarks = document.getElementById("remark");

const todayDate = getCurrentDate();

penalint_form.addEventListener("submit", function (e) {
    e.preventDefault();

    const collect = {
        scheme: calculatedValues.scheme,
        penalRate: calculatedValues.penalRate,
        penal: calculatedValues.penal,
        days: calculatedValues.days,
        pledgeno: pledgeNo.value,
        discount: discountEl.value,
        receivdtAmt: receivdtAmtEl.value,
        pay_mode: paymode.value,
        loandate: loandateInput.value,
        paidup: paidupInput.value,
        upto: uptoInput.value,
        amount: amountInput.value,
        dateTime: todayDate,
        remark:remarks
    };

    const messageContainer = document.getElementById("messageContainer");
    const collectionRef = ref(database, `${branchid.value}/${paymode.value}`);

    push(collectionRef, collect)
        .then(() => {
            messageContainer.innerHTML = `<p class="success-message">Saved</p>`;
             setTimeout(() => {    
             messageContainer.innerHTML = "";
         }, 3000);

            penalint_form.reset();
        })
        .catch((error) => {
            console.error("Error saving data: ", error);
            messageContainer.innerHTML = `<p class="error-message">Not Saved: ${error.message}. Please try again.</p>`;
             setTimeout(() => {    
             messageContainer.innerHTML = "";
         }, 3000);
        });
});

function updateReceivedAmount() {
  const amount = parseFloat(penalintAmount.value) || 0;
  const discount = parseFloat(discountEl.value) || 0;
  const receivedAmt = amount - discount;
  receivdtAmtEl.value = receivedAmt >= 0 ? receivedAmt.toFixed(2) : "";
}