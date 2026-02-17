import { database, ref, get, remove } from "./database.js";
import { formatDate, checkAndSetBranchName, hideBranchBoxIfAdmin, branchDropList, settingsLinkOff,  balanceLinkOff, getUserRole } from './utils.js';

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
const role = getUserRole();
const branchid = document.getElementById("hidbranchName");
const tableReport = document.getElementById("tableBody");
const fromdt = document.getElementById("fromdate");
const todt = document.getElementById("todate");
const displayBtn = document.querySelector(".display");

const branchname = document.getElementById("brName");

displayBtn.addEventListener("click", () => {
    const selectedBranch = branchid.value;
    const selectedToDate = todt.value;
    const selectedFromDate = fromdt.value;

    if (!selectedBranch || !selectedToDate || !selectedFromDate) {
        messageContainer.innerHTML = `<p class="info-message">Select branch.<p>`;
        setTimeout(() => { messageContainer.innerHTML = ""; }, 3000);
        return;
    }

    const fromDate = new Date(selectedFromDate);
    const toDate = new Date(selectedToDate);
    tableReport.innerHTML = "";

    const allRows = [];
    const subGroups = ["Cash", "Headoffice(interbranch)", "Renewal"];

    const promises = subGroups.map(group => {
        const groupRef = ref(database, `${role === "local" ? selectedBranch : branchname.value}/${group}`);
        return get(groupRef).then(snapshot => {
            if (snapshot.exists()) {
                let userArray = Object.entries(snapshot.val());
                userArray
                    .filter(([id, val]) => {
                        const recordDate = new Date(val.dateTime);
                        return recordDate >= fromDate && recordDate <= toDate;
                    })
                    .forEach(([id, val]) => {
                        allRows.push({
                            id,
                            group,
                            ...val
                        });
                    });
            }
        });
    });

    Promise.all(promises).then(() => {
    tableReport.innerHTML = "";

    allRows.sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));

    allRows.forEach(entry => {
        tableReport.innerHTML += `
          <tr>
                <td style="display:none" data-group="${entry.group}"></td>
                <td>${formatDate(entry.dateTime || "-")}</td>
                <td>${formatDate(entry.loandate || "-")}</td>
                <td>${entry.pledgeno || "-"}</td>
                <td>${entry.scheme || "-"}</td>
                <td>${formatDate(entry.paidup || "-")}</td>
                <td>${formatDate(entry.upto || "-")}</td>
                <td>${entry.days || "-"}</td>
                <td>${entry.penalRate || "-"}%</td>
                <td>${entry.penal || "0"}.00</td>
                <td>${entry.discount || "0"}.00</td>
                <td>${entry.receivdtAmt || "0"}</td>
                    ${role === "superadmin" || role === "admin" ? 
                `<td>${entry.remark || ""}</td>
                <td class="no-print" title="Delete"><button class="delete_btn" data-id="${entry.id}" data-branch="${entry.branch}">🗑️</button></td>`: ""}        
          </tr>
        `;
    });

    if (allRows.length === 0) {
        tableReport.innerHTML = `<tr><td colspan="13" style="text-align:center;">No data found</td></tr>`;
    }
});

});



tableReport.addEventListener("click", async (event) => {
    if (event.target.classList.contains("delete_btn")) {
        const id = event.target.getAttribute("data-id");
        const row = event.target.closest("tr");

        const groupCell = row.querySelector("td[data-group]");
        const group = groupCell?.getAttribute("data-group");

        if (!group) {
            messageContainer.innerHTML = `<p class="error-message">Unable to determine group. Deletion failed</p>`
            return;
        }

        const selectedBranch = branchid.value;
        const branchPath = role === "local" ? selectedBranch : branchname.value;
        const deletePath = `${branchPath}/${group}/${id}`;

        const confirmed = await showConfirmModal();
        if (confirmed) {
            await remove(ref(database, deletePath));
            messageContainer.innerHTML = `<p class="success-message">deleted</p>`;
             setTimeout(() => {    
             messageContainer.innerHTML = "";
         }, 3000);
            row.remove();
        }
    }
});


function showConfirmModal() {
    return new Promise((resolve) => {
        const modal = document.getElementById("confirmModal");
        const yesBtn = document.getElementById("confirmYes");
        const noBtn = document.getElementById("confirmNo");

        modal.style.display = "flex";

        const cleanup = () => {
            modal.style.display = "none";
            yesBtn.removeEventListener("click", onYes);
            noBtn.removeEventListener("click", onNo);
        };

        const onYes = () => {
            cleanup();
            resolve(true);
        };
        const onNo = () => {
            cleanup();
            resolve(false);
        };

        yesBtn.addEventListener("click", onYes);
        noBtn.addEventListener("click", onNo);
    });
}
