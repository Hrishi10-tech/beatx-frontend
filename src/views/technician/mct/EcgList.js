import { Divide } from 'lucide-react'
import { CCard, CCardBody, CButton, CInputGroup, CInputGroupText, CFormInput, CCardHeader, CTable, CTableHead, CTableBody, CTableRow, CTableDataCell, CContainer } from '@coreui/react-pro'
import axios from 'axios';
import React from 'react'
import EcgGraph from './EcgGraph'
import { format } from 'date-fns'; 
import { useLocation, useNavigate } from 'react-router-dom'
import { getECGFile } from '../../../service/technician';





const EcgList = () => {
    const user = localStorage.getItem("username");
    const navigate = useNavigate();
    const location = useLocation();
    // const { EcgList = [], patientId, physicianid } = location.state || {};
    const { EcgList = [], patientData } = location.state || {};
    const patientId = patientData.patientId;
    const physicianId = patientData.physicianId;
    console.log('patientdataaaa', patientData)
    // console.log('patientid, physicianId and ecglist', patientId, physicianId, EcgList);

    // Function to extract and format the timestamp from the file path
    const formatTimestamp = (path) => {  
      const parts = path.split('/');
      const filename = parts[parts.length - 1];     
      const timestampPart = filename.split('-').slice(0, 6); 
      const [year, month, day, hour, minute, second] = timestampPart.map(Number); 
      const dateObj = new Date(year, month - 1, day, hour, minute, second); 
      return format(dateObj, 'yyyy/MM/dd HH:mm:ss');
    };

    const fetchS3File = async (signedUrl) => {
      try {
        const response = await axios.get(signedUrl, { responseType: 'text' });
        // console.log('File Content:', response);
        return response;
      } catch (error) {
        console.error('Error fetching S3 file:', error);
        throw error;
      }
    };

    const fetchEcgValues = async (ecgPath, patientId) => {
      try {
          const response = await getECGFile({ ecgPath, patientId, physicianId });
          const data = response.data.url;
          // console.log('response from ecgvalues', data);
          if(response.data) {
            const fileContent = await fetchS3File(data)
            // console.log("filecontenttt",fileContent.data)
            const ecgValues = fileContent.data
            if(fileContent.data) {
              navigate(`/technician/mct/view/graph`, {
                state: {
                  ecgValues,
                  patientData,
                }
              })
            }
          }
      } catch (error) {
          console.error('Error fetching ECG values:', error);
      }
  };

    return (
        <CCard className="rounded-content-card">
            <CCardHeader>
                <h5>{user}</h5>
            </CCardHeader>
            <CCardBody>
                <CContainer className="w-50">
                    <CTable striped>
                        <CTableBody>
                            {EcgList.map((ecgPath, index) => (
                                <CTableRow key={index}>
                                    <CTableDataCell className="text-center">
                                      <span style={{ marginRight: '14px' }}>
                                          {`${formatTimestamp(ecgPath)} ecg.txt`}
                                      </span>
                                        <CButton
                                            color="secondary"
                                            shape="rounded-pill"
                                            onClick={() =>
                                              fetchEcgValues(ecgPath, patientId)
                                              // navigate('/technician/mct/view/graph')
                                            }
                                        >
                                            View
                                        </CButton>
                                    </CTableDataCell>
                                </CTableRow>
                            ))}
                        </CTableBody>
                    </CTable>
                </CContainer>
            </CCardBody>
        </CCard>
    );
};


export default EcgList