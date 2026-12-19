// Makes the first admin. Used by create-admin.sh, which sends name, email and password, one per line.
let input = ''
for await (const chunk of process.stdin) input += chunk
const [name, email, password] = input.split(/\r?\n/)

const response = await fetch(`http://127.0.0.1:${process.env.PORT || 30000}/api/users/first-register`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ name, email, password, role: 'admin' }),
})
if (response.ok) {
  console.log('The admin account is ready.')
} else {
  const { errors } = await response.json().catch(() => ({}))
  console.error(
    response.status === 403
      ? 'An account already exists. Add others from the panel.'
      : (errors?.[0]?.message ?? `Failed with status ${response.status}`),
  )
  process.exit(1)
}
