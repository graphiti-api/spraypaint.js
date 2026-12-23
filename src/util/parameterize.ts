const parameterize = (obj: any, prefix?: string): string => {
  let str = []

  for (let key in obj) {
    if (obj.hasOwnProperty(key)) {
      let value = obj[key]

      if (value !== undefined && value !== null && value !== "") {
        if (prefix) {
          key = `${prefix}[${key}]`
        }

        if (Array.isArray(value)) {
          value = value.map(v => {
            return maybeEncode(v)
          })
          if (value.length > 0) {
            str.push(`${key}=${value.join(",")}`)
          }
        } else if (typeof value === "object") {
          str.push(parameterize(value, key))
        } else {
          str.push(`${key}=${maybeEncode(value)}`)
        }
      }
    }
  }

  // remove blanks
  str = str.filter(p => {
    return !!p
  })

  return str.join("&")
}

// Characters encodeURIComponent leaves untouched.
const isUnreserved = (char: string): boolean => {
  return /^[A-Za-z0-9\-_.!~*'()]$/.test(char)
}

// IE does not encode by default like other browsers. Keep well-formed
// %XX escapes as they are and encode only the characters that need it, so
// an already-encoded value is not double-encoded and a literal "%" is safe.
const maybeEncode = (value: string): string => {
  if (typeof value !== "string") {
    return encodeURIComponent(value)
  }

  const chars = Array.from(value)
  let encoded = ""

  for (let i = 0; i < chars.length; i++) {
    const char = chars[i]
    const isPercentEscape =
      char === "%" &&
      /^[0-9A-Fa-f]{2}$/.test(chars.slice(i + 1, i + 3).join(""))

    if (isPercentEscape) {
      encoded += chars.slice(i, i + 3).join("")
      i += 2
    } else if (isUnreserved(char)) {
      encoded += char
    } else {
      encoded += encodeURIComponent(char)
    }
  }

  return encoded
}

export { parameterize as default }
