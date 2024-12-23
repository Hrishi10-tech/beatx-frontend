
export const dbName = 'ecgValueDB'
export const storeName = 'ecgValue'
export const ecgList='ecgList'

// open or create indexdb

export async function openDB() {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(dbName, 1)

    request.onupgradeneeded = (event) => {
      const db = event.target.result
      if (!db.objectStoreNames.contains(storeName)) {
        db.createObjectStore(storeName, { keyPath: "cacheKey" })
      }
      if(!db.objectStoreNames.contains(ecgList)){
        db.createObjectStore(ecgList,{keyPath:"cacheKey"})
          
      }
    }

    request.onsuccess = (event) => {
      resolve(event.target.result)
    }
    request.onerror = (event) => reject('IndexedDB Error: ' + event.target.errorCode)
  })
}

// add data to indexdb

export async function addDataToDB(cacheKey, data) {
    const db = await openDB();
  
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, "readwrite");
      const store = transaction.objectStore(storeName);
  
      const request = store.put({ cacheKey, data }); 
  
      request.onsuccess = () => {
        console.log("Data successfully added/updated in IndexedDB");
        resolve(true);
      };
  
      request.onerror = (event) => {
        console.error("Error adding/updating data in IndexedDB:", event.target.error);
        reject(event.target.error);
      };
    });
  }
  

// get data from indexdb
export async function getEcgValueByIndex(cacheKey) {
   
    const db = await openDB(); // Open the database
  
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, "readonly");
      const request = transaction.objectStore(storeName).get(cacheKey);
    
  
      // Resolve the promise on success
      request.onsuccess = () => {
        resolve(request.result?.data || null);
      };
  
      // Reject the promise on error
      request.onerror = (event) => {
        console.error("Error fetching data from IndexedDB:", event.target.error);
        reject(event.target.error);
      };
    });
  }
  
