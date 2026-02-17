//date dd/mm/yyyy format
export function formatDate(dateString) {
    if (!dateString) return "Unknown Date";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
}

//branch name 
export function checkAndSetBranchName() {
    const branchName = localStorage.getItem('brName');

    if (branchName) {
        const nameDisplay = document.getElementById('branchNamehid');
        const nameInput = document.getElementById('hidbranchName');

        if (nameDisplay) nameDisplay.textContent = branchName;
        if (nameInput) nameInput.value = branchName;
    } else {
        window.location.href = './login.html';
    }
}

// current date get
export function getCurrentDate() {
    return new Date().toISOString().split("T")[0];
}

//report baranch input show
export function hideBranchBoxIfAdmin() {
  const userpremition = localStorage.getItem('userId');
  const branchnameel = document.getElementById("branchname"); 
  const tableth = document.getElementById("dlt_th_btn");
  const remark = document.getElementById("remark_tbl");

  if (userpremition === "1") {
    if (branchnameel) branchnameel.style.display = 'none';
    if (tableth) tableth.style.display = 'none';
    if (remark) remark.style.display = 'none';
  }
}

// setings page show
export function settingsLinkOff(){
const userpremition = getUserRole();
    const settingsLink = document.getElementById("settingsLink");
    if ((userpremition === "local" || userpremition === "2") && settingsLink) {
    const anchor = settingsLink.querySelector("a"); 
    if (anchor) {  
        anchor.removeAttribute("href");
    }
  }
};

//all branch balance page show
export function balanceLinkOff(){
const userpremition = getUserRole();
    const balanceLink = document.getElementById("balancelink");
    if ((userpremition === "local") && balanceLink) {
    const anchor = balanceLink.querySelector("a"); 
    if (anchor) {  
        anchor.removeAttribute("href");
    }
  }
};

//branch drop list
export function branchDropList() {    
    const branchSelect = document.getElementById("brName");    
    fetch("resources/droplist.json")        
    .then(response => response.json())        
    .then(data => {            
        branchSelect.innerHTML = ``;            
        data.branches.forEach(branch => {                
            const option = document.createElement("option");                
            option.value = branch;                
            option.textContent = branch;               
            branchSelect.appendChild(option);            
        });
    })        
    .catch(error => console.error("Error loading branches:", error));
};

//user permission 
export function getUserRole() {
  const id = localStorage.getItem("userId");
  if (id === "3") return "superadmin";
  if (id === "2") return "admin";
  if (id === "1") return "local";
  return "unknown";
}
