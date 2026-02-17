//db
import { database, ref, push, onValue, update } from "./database.js";
import { checkAndSetBranchName, settingsLinkOff,  balanceLinkOff } from './utils.js';

document.addEventListener("DOMContentLoaded", () => {
    checkAndSetBranchName();
    settingsLinkOff();
     balanceLinkOff();
     
    if (date_tr) {
        const today = new Date().toISOString().split("T")[0];
        date_tr.value = today;
    }

});

const date_tr = document.getElementById("tr_date")
const account = document.getElementById("account")
const amount_tr = document.getElementById("tr_amount")
const naration_tr = document.getElementById("tr_naration")

const transfer_form = document.getElementById("transfer_form");

const branchid = document.getElementById("hidbranchName");

 transfer_form.addEventListener("submit", function (e) { 
    e.preventDefault();   

      const collect = {
        tr_date: date_tr.value,    
        account: account.value,
        tr_amount: amount_tr.value,         
        tr_naration: naration_tr.value                          
      };

  const messageContainer = document.getElementById("messageContainer");

  const transferRef = ref(database, `${branchid.value}/transfer`);
      push(transferRef, collect)
          .then(() => {
              messageContainer.innerHTML = `<p class="success-message">Saved successfully!</p>`;
             setTimeout(() => {    
             messageContainer.innerHTML = "";
         }, 3000);

              transfer_form.reset();
          })
          .catch((error) => {
              console.error("Error saving data: ", error);
              messageContainer.innerHTML = `<p class="error-message">Not Saved: ${error.message}. Please try again.</p>`;
               setTimeout(() => {    
             messageContainer.innerHTML = "";
         }, 3000);
          });
  });