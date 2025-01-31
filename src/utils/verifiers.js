
  import { isValidPhoneNumber } from 'libphonenumber-js';
  import validator from 'validator';

  export const isValidMobileNumber = (phoneNumber) => {
    const mobile= `+${phoneNumber}`
    return isValidPhoneNumber(mobile);
  }

  export const isValidName = (name) => {
    const nameRegex = /^[A-Za-z\s]+$/;
    return typeof name === "string" && name.trim() !== "" && nameRegex.test(name);
  };

export const isValidEmail = (email) => {
  return validator.isEmail(email);
}

export const isValidPassword=(password)=>{
    const passwordRegex=/^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*(),.?":{}|<>])[A-Za-z0-9!@#$%^&*(),.?":{}|<>]{8,20}$/;
    return passwordRegex.test(password)
}