import { database, ref, get } from "./database.js";
import { formatDate, checkAndSetBranchName, hideBranchBoxIfAdmin, branchDropList, settingsLinkOff, balanceLinkOff } from './utils.js';

document.addEventListener("DOMContentLoaded", () => {
    checkAndSetBranchName();
    hideBranchBoxIfAdmin();
    branchDropList();
    settingsLinkOff();
     balanceLinkOff();

    // Set default date values
    const toDateInput = document.getElementById("todate");
    const fromDateInput = document.getElementById("fromdate");

    if (toDateInput) {
        const today = new Date().toISOString().split("T")[0];
        toDateInput.value = today;
    }
    if (fromDateInput) {
        const defaultFromDate = "2025-04-01";
        fromDateInput.value = defaultFromDate;
    }
});

const branchid = document.getElementById("hidbranchName");
const tableReport = document.getElementById("tableBody");
const fromdt = document.getElementById("fromdate");
const todt = document.getElementById("todate");
const accountEl = document.getElementById("account");
const displayBtn = document.querySelector(".display");
const messageContainer = document.getElementById("messageContainer");
const dispalyMode = document.getElementById("mode");

const userpremition = localStorage.getItem('userId');
const branchname = document.getElementById("brName");

displayBtn.addEventListener("click", async () => {
    const selectedBranch = branchid.value;
    const selectedToDate = todt.value;
    const selectedFromDate = fromdt.value;
    const selectedAccount = accountEl.value;
    const modeValue = dispalyMode.value;

if (!selectedBranch || !selectedToDate || !selectedFromDate || !selectedAccount) {        
    messageContainer.innerHTML = `<p class="info-message">Select branch and account.<p>`;
    setTimeout(() => {    
             messageContainer.innerHTML = "";
         }, 3000);        
    return;
}

const fromDate = new Date(selectedFromDate);
const toDate = new Date(selectedToDate);

tableReport.innerHTML = "";
    let allData = [];

    displayBtn.disabled = true; 

try {
    let allData = [];

    if (modeValue !== "2") {
        const ledgerRef = ref(database, `${userpremition === "1" ? selectedBranch : branchname.value}/${selectedAccount}`);
        const ledgerSnap = await get(ledgerRef);
        if (ledgerSnap.exists()) {
            const ledgerData = Object.entries(ledgerSnap.val());
            const filteredLedger = ledgerData.filter(([id, val]) => {
                const date = new Date(val.dateTime);
                return date >= fromDate && date <= toDate;
            });
            allData.push(...filteredLedger.map(([id, val]) => ({
                date: val.dateTime,
                narration: val.tr_naration || val.pledgeno || "-",
                debit: Number(val.tr_amount || 0),
                credit: Number(val.receivdtAmt || 0)
            })));
        }
    }

    if (selectedAccount !== "Renewal") {
        const transferRef = ref(database, `${userpremition === "1" ? selectedBranch : branchname.value}/transfer`);
        const transferSnap = await get(transferRef);

        if (transferSnap.exists()) {
            const transferData = Object.entries(transferSnap.val());
            const filteredTransfer = transferData.filter(([id, val]) => {
                const date = new Date(val.tr_date);
                return date >= fromDate && date <= toDate;
            });
            allData.push(...filteredTransfer.map(([id, val]) => ({
                date: val.tr_date,
                narration: val.tr_naration || val.pledgeno || "-",
                debit: Number(val.tr_amount || 0),
                credit: Number(val.receivdtAmt || 0)
            })));
        }
    }

    tableReport.innerHTML = "";

    if (allData.length === 0) {
        tableReport.innerHTML = `<tr><td colspan="5">No data found</td></tr>`;
        return;
    }

    allData.sort((a, b) => new Date(a.date) - new Date(b.date));
    let runningBalance = 0;

    allData.forEach(entry => {
        let amount1 = 0;
        let amount2 = 0;

        if (selectedAccount === "Cash") {
            amount1 = Number(entry.credit || "");
            amount2 = Number(entry.debit || "");
        } else if (selectedAccount === "Headoffice(interbranch)" || selectedAccount === "Renewal") {
            amount1 = Number(entry.credit || entry.debit || 0);
            amount2 = "";
        }

        runningBalance += (amount1 - amount2);

        tableReport.innerHTML += `
            <tr>
                <td>${formatDate(entry.date)}</td>
                <td>${entry.narration}</td>
                <td>${amount1}</td>
                <td>${amount2}</td>
                <td>${runningBalance.toFixed(2)}</td>
            </tr>
        `;
    });

} catch (err) {
    console.error("Error fetching data:", err);
    tableReport.innerHTML = `<tr><td colspan="5">Error fetching data</td></tr>`;
} finally {
    displayBtn.disabled = false; 
}
});