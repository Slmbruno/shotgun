var i = 0,
  authStrings = [],
  authCredentials = ['delphi:delphi', 'david:david']

var k = 0,
  authDevStrings = [],
  authDevCredentials = ['aclmiguel:esometerumif']

// construct Basic Auth strings
authCredentials.forEach((element) => {
  authStrings[i] = btoa(element)
  i++
})
authDevCredentials.forEach((element) => {
  authDevStrings[k] = btoa(element)
  k++
})

export default function areCredentialsValid(auth, isAlphaServer) {
  if (!auth) return false

  const authValue = auth.split(' ')[1] // remove "Basic"
  if (isAlphaServer) return authStrings.includes(authValue)
  return authDevStrings.includes(authValue)
}
