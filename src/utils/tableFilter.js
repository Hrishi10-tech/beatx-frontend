export const searchConfig = {
  SuperAdmin: ['username', 'firstname', 'middlename', 'lastname'],
  DeviceAdmin: ['serialNumber'],
  PracticeAdmin: ['name'],
}

export const searchFilter = (data, searchQuery, keys) => {
  if (!searchQuery) return data
  const searchLower = searchQuery?.toLowerCase().trim()
  return data?.filter((item) => {
    return keys.some((key) => item[key]?.toString().toLowerCase().includes(searchLower))
  })
}
