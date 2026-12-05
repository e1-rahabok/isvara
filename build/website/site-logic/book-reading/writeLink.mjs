// The "Know this area? Write to us" email link (R-CONTENT-010, R-WRITE-003): pure, so a test can build it with a fixture address.
// The address is the deployment's setting and is put into the link only on the visitor's click, so no page holds it.
export function writeLink({ address, subject, origin, pathname, section }) {
  if (!address) return null
  const body = `Page: ${origin}${pathname}\nSection: ${section}\n\n`
  return `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
