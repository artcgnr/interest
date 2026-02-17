import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getDatabase, ref, push, onValue, update, set, get, remove} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-database.js";

const appSetting = {
   apiKey: "AIzaSyC8GcY0VZnYDlncZ3hW0iX-tojdj8tROog",
   authDomain: "penalinterest.firebaseapp.com",
   databaseURL: "https://penalinterest-default-rtdb.asia-southeast1.firebasedatabase.app/",
   projectId: "penalinterest",
   storageBucket: "penalinterest.firebasestorage.app",
   messagingSenderId: "45445040842",
   appId: "1:45445040842:web:7b3c0fa564e7fd19610233"
};

const app = initializeApp(appSetting);
const database = getDatabase(app);

export { database, ref, push, onValue, update, set, get, remove }; 