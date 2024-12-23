import axios from 'axios'
import { getECGFile } from '../service/technician'

export const getEcgFileData = async (indices, patientId, physicianId) => {
    
  const promises = indices.map(async (index) => {
    return getECGFile({ index, patientId, physicianId })
      .then((response) => {
        if (!response.data) {
          throw new Error(`No data in response for index ${index}`)
        }
        return axios.get(response.data.url, { responseType: 'text' })
      })
      .then((fileContent) => {
        if (!fileContent.data) {
          throw new Error(`Failed to fetch ECG values for index ${index}`)
        }
        return fileContent.data
      })
  })

  return Promise.all(promises)
}
export default getEcgFileData
