export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

export const validatePassword = (password, minLength = 6) => {
  return password && password.length >= minLength
}

export const validateRequired = (value) => {
  return value !== null && value !== undefined && value !== ''
}

export const validatePhoneNumber = (phone) => {
  const re = /^[\d\s\-+()]+$/
  return re.test(phone)
}

export const validateUrl = (url) => {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}
