export const searchConfig = {
  SuperAdmin: ['username', 'firstname', 'middlename', 'lastname'],
  DeviceAdmin:['serialNumber']
}

export const searchFilter = (data, searchQuery, keys) => {
  const searchLower = searchQuery?.toLowerCase().trim()
  return data?.filter((item) => {
    return keys.some((key) => item[key]?.toString().toLowerCase().includes(searchLower))
  })
}
