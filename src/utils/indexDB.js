export const dbName = 'ecgValueDB'
export const storeName = 'ecgValue'
export const ecgList = 'ecgList'

// open or create indexdb

export async function openDB() {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(dbName, 1)

    request.onupgradeneeded = (event) => {
      const db = event.target.result
      if (!db.objectStoreNames.contains(storeName)) {
        db.createObjectStore(storeName, { keyPath: 'cacheKey' })
      }
      if (!db.objectStoreNames.contains(ecgList)) {
        db.createObjectStore(ecgList, { keyPath: 'cacheKey' })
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
  const db = await openDB()

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite')
    const store = transaction.objectStore(storeName)

    const request = store.put({ cacheKey, data })

    request.onsuccess = () => {
      resolve(true)
    }

    request.onerror = (event) => {
      console.error('Error adding/updating data in IndexedDB:', event.target.error)
      reject(event.target.error)
    }
  })
}

export async function addPreviousDataToDB(cacheKey, data) {
  const db = await openDB()

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite')
    const store = transaction.objectStore(storeName)

    // Check if there is already an entry for the cacheKey
    const getRequest = store.get(cacheKey)

    getRequest.onsuccess = () => {
      const existingData = getRequest.result?.data || []

      // Prepend the new data to existing data
      const updatedData = [data, ...existingData]

      // Save the updated data back to the store
      const putRequest = store.put({ cacheKey, data: updatedData })

      putRequest.onsuccess = () => {
        console.log('Data successfully prepended in IndexedDB')
        resolve(true)
      }

      putRequest.onerror = (event) => {
        console.error('Error updating data in IndexedDB:', event.target.error)
        reject(event.target.error)
      }
    }

    getRequest.onerror = (event) => {
      console.error('Error fetching data from IndexedDB:', event.target.error)
      reject(event.target.error)
    }
  })
}

// get data from indexdb
export async function getEcgValueByIndex(cacheKey) {
  const db = await openDB() // Open the database

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readonly')
    const request = transaction.objectStore(storeName).get(cacheKey)

    // Resolve the promise on success
    request.onsuccess = () => {
      resolve(request.result?.data || null)
    }

    // Reject the promise on error
    request.onerror = (event) => {
      console.error('Error fetching data from IndexedDB:', event.target.error)
      reject(event.target.error)
    }
  })
}

export async function clearDBBasedOnPath() {
  const path = window.location.pathname // Get the current URL path
  const db = await openDB() // Open the database

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([storeName, ecgList], 'readwrite')

    // Clear the 'ecgValue' store
    transaction.objectStore(storeName).clear().onsuccess = () => {
      console.log(`Cleared ${storeName} successfully.`)
    }

    // Clear the 'ecgList' store
    transaction.objectStore(ecgList).clear().onsuccess = () => {
      console.log(`Cleared ${ecgList} successfully.`)
    }

    transaction.oncomplete = () => {
      console.log(`Database cleared for path: ${path}`)
      resolve(true)
    }

    transaction.onerror = (event) => {
      console.error('Error clearing database:', event.target.error)
      reject(event.target.error)
    }
  })
}
