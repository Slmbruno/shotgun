var i = 0,
  authStrings = [],
  authCredentials = ['aclmiguel:esometerumif']

// construct Basic Auth strings
authCredentials.forEach((element) => {
  authStrings[i] = btoa(element)
  i++
})

export default function areCredentialsValid(auth) {
  if (!auth) return false

  const authValue = auth.split(' ')[1] // remove "Basic"

  return authStrings.includes(authValue)
}
