import { addDataToDB, addPreviousDataToDB, getEcgValueByIndex } from '../utils/indexDB'

export default function useEcgValue() {
  const addEcgValue = async (id, data) => {
    
    await addDataToDB(id, data)
  }
  const addPreviousEcgValue = async (id, data) => {
    
    await addPreviousDataToDB(id, data)
  }
  const getEcgValue = async (cacheKey) => {
   
    return await getEcgValueByIndex(cacheKey)
  }
  return { addEcgValue, addPreviousEcgValue, getEcgValue } 
}
