import { addDataToDB, getEcgValueByIndex } from '../utils/indexDB'

export default function useEcgValue() {
  const addEcgValue = async (id, data) => {
    await addDataToDB(id, data)
  }
  const getEcgValue = async (cacheKey) => {
   
    return await getEcgValueByIndex(cacheKey)
  }
  return { addEcgValue, getEcgValue }
}
