import { database, ref, get } from "./database.js";
import {  checkAndSetBranchName,  hideBranchBoxIfAdmin,  branchDropList,  settingsLinkOff,  balanceLinkOff} from './utils.js';

document.addEventListener("DOMContentLoaded", () => {
  checkAndSetBranchName();
  hideBranchBoxIfAdmin();
  branchDropList();
  settingsLinkOff();
  balanceLinkOff();

  const toDateInput = document.getElementById("todate");
  const fromDateInput = document.getElementById("fromdate");
  const today = new Date().toISOString().split("T")[0];
  toDateInput.value = today;
  fromDateInput.value = "2025-04-01";
});

document.getElementById("totalBalanceBtn").addEventListener("click", async () => {
  const totalBalanceBtn = document.getElementById("totalBalanceBtn");
  const tableBody = document.getElementById("tableBody"); 

  totalBalanceBtn.disabled = true;
   spinner.style.display = "flex";    

  try {
    const fromDate = new Date(document.getElementById("fromdate").value);
    const toDate = new Date(document.getElementById("todate").value);
    const accountType = document.getElementById("account").value;
    const mode = document.getElementById("mode").value;
    const spinner = document.getElementById("spinner");
    
    spinner.style.display = "flex"; 

    tableBody.innerHTML = "";

    const table = document.querySelector("#report_table table");
    const oldFoot = table.querySelector("tfoot");
    if (oldFoot) oldFoot.remove();

    const rootSnap = await get(ref(database));
    const allBranches = Object.keys(rootSnap.val() || {}).filter(
      name => name !== "transfer" && name !== "settings" && name !== "users"
    );

    const branchBalances = [];

    for (const branch of allBranches) {
      let allData = [];

      if (mode !== "2") {
        const ledgerSnap = await get(ref(database, `${branch}/${accountType}`));
        if (ledgerSnap.exists()) {
          const ledgerData = Object.values(ledgerSnap.val());
          const filtered = ledgerData.filter(entry => {
            const d = new Date(entry.dateTime);
            return d >= fromDate && d <= toDate;
          });
          allData.push(...filtered.map(val => ({
            credit: Number(val.receivdtAmt || 0),
            debit: Number(val.tr_amount || 0)
          })));
        }
      }

      if (accountType !== "Renewal") {
        const transferSnap = await get(ref(database, `${branch}/transfer`));
        if (transferSnap.exists()) {
          const transferData = Object.values(transferSnap.val());
          const filtered = transferData.filter(val => {
            const d = new Date(val.tr_date);
            return d >= fromDate && d <= toDate;
          });
          allData.push(...filtered.map(val => ({
            credit: Number(val.receivdtAmt || 0),
            debit: Number(val.tr_amount || 0)
          })));
        }
      }

      let runningBalance = 0;
      allData.forEach(entry => {
        let cr = 0, dr = 0;
        if (accountType === "Cash") {
          cr = entry.credit;
          dr = entry.debit;
        } else {
          cr = entry.credit || entry.debit;
          dr = 0;
        }
        runningBalance += (cr - dr);
      });

      branchBalances.push({ branch, balance: runningBalance.toFixed(2) });
    }

    // Display table
    let grandTotal = 0;
    branchBalances.forEach((b, index) => {
      tableBody.innerHTML += `
        <tr>
          <td style="text-align:center;">${index + 1}</td>
          <td>${b.branch}</td>
          <td style="text-align:right;">${parseFloat(b.balance).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
        </tr>`;
      grandTotal += parseFloat(b.balance);
    });

    const tfoot = document.createElement("tfoot");
    tfoot.innerHTML = `
      <tr style="background-color: #f0f0f0;">
        <td colspan="2" style="text-align:right; font-weight:bold;">Grand Total</td>
        <td style="text-align:right; font-weight:bold;"> ${grandTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
      </tr>`;
    table.appendChild(tfoot);

  } catch (err) {
    console.error("Error:", err);
    tableBody.innerHTML = `<tr><td colspan="3">Error fetching data</td></tr>`;
  } finally {    
    totalBalanceBtn.disabled = false;   
    spinner.style.display = "none";      
  }
});


// Export to Excel
document.getElementById("exportExcelBtn").addEventListener("click", () => {
  const table = document.querySelector("#report_table table");
  const wb = XLSX.utils.table_to_book(table, { sheet: "Total Balance" });
  XLSX.writeFile(wb, "TotalBalance.xlsx");
});


// print
document.getElementById("printBtn").addEventListener("click", () => {
  const reportTable = document.getElementById("report_table").innerHTML;

  const fromDateVal = document.getElementById("fromdate").value;
  const toDateVal = document.getElementById("todate").value;
  const accountType = document.getElementById("account").value;

  const printWindow = window.open('', '', 'width=900,height=600');
  printWindow.document.write(`
    <html>
      <head>
        <title>Total Balance Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th, td { border: 1px solid #ccc; padding: 8px; text-align: right; }
          th:first-child, td:first-child { text-align: center; }
          th:nth-child(2), td:nth-child(2) { text-align: left; }
          tfoot td { font-weight: bold; background-color: #f0f0f0; }
          .date-range { margin-top: 6px; font-size: 13px; }
        </style>
      </head>
      <body>
        <h3>Branch Balance Report</h3>
        <p><strong>Account:</strong>${accountType}</p>
        <div class="date-range">
          <strong>From:</strong> ${fromDateVal} &nbsp;&nbsp;
          <strong>To:</strong> ${toDateVal}
        </div>
        ${reportTable}
      </body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
  printWindow.close();
});
