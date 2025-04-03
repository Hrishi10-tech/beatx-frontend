import { format } from 'date-fns'


export function ConvertSecondsIntoTimeFormat(Seconds) {
    var DisplayTime = "";
    var TimeDistance = Seconds * 1000; // Convert to ms
    if (Seconds <= 0) {
      DisplayTime = "00:00:00";
    } else {
      //calculations for days, hours, minutes and seconds
      var days = Math.floor(TimeDistance / (1000 * 60 * 60 * 24));
      var hours = Math.floor(
        (TimeDistance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
      );
      var minutes = Math.floor(
        (TimeDistance % (1000 * 60 * 60)) / (1000 * 60)
      );
      var seconds = Math.floor((TimeDistance % (1000 * 60)) / 1000);
  
      if (hours < 10) {
        hours = "0" + hours;
      }
  
      if (minutes < 10) {
        minutes = "0" + minutes;
      }
  
      if (seconds < 10) {
        seconds = "0" + seconds;
      }
  
      DisplayTime = hours + ":" + minutes + ":" + seconds;
    }
    return DisplayTime;
  }

  export const calculateAge = async (dob) => {
    if (!dob) return null; // Handle case where dob is not provided
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    
    // Adjust if the birthday hasn't occurred this year
    const hasHadBirthdayThisYear =
      today.getMonth() > birthDate.getMonth() ||
      (today.getMonth() === birthDate.getMonth() && today.getDate() >= birthDate.getDate());
  
    if (!hasHadBirthdayThisYear) {
      age -= 1;
    }
  
    return age;
  };

  export const formatTimestamp = (path, use12HourFormat = false) => {
    const parts = path.split('/');
    const filename = parts[parts.length - 1];
    const filenameParts = filename.split('-');
    if (filenameParts.length < 7) return "Invalid Filename";
    const timestampPart = filenameParts.slice(0, 6);
    const blockNumber = filenameParts[6];
    const [year, month, day, hour, minute, second] = timestampPart.map(Number);
    const dateObj = new Date(year, month - 1, day, hour, minute, second);
    
    let formattedDate = use12HourFormat 
        ? format(dateObj, 'yyyy/MM/dd hh:mm:ss a') // 12-hour format with AM/PM
        : format(dateObj, 'yyyy/MM/dd HH:mm:ss');  // 24-hour format
    
    if (!isNaN(blockNumber) && Number.isInteger(Number(blockNumber))) {
        formattedDate += ` ( ${blockNumber} )`;
    }
    return formattedDate;
  }
  

  export const studyStatusOptions = [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'completed', label: 'Completed' },
    { value: 'terminated', label: 'Terminated' },
  ]

  export const deviceStatusOptions = [
    { value: 'Assigned - Active', label: 'Assigned - Active' },
    { value: 'Assigned', label: 'Assigned' },
    { value: 'Un-Assigned - In-active', label: 'UnAssigned' },
  ]