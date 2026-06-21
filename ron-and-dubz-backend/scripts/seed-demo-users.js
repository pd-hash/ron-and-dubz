const { supabaseAdmin } = require('../src/config/supabase')

const demoUsers = [
  {
    email: 'jp@ronanddubz.com',
    password: 'admin123',
    name: 'John Paul Despabiladeras',
    role: 'admin',
    status: 'Active',
  },
  {
    email: 'marc@ronanddubz.com',
    password: 'staff123',
    name: 'Marc Steven Gales',
    role: 'staff',
    status: 'Active',
  },
  {
    email: 'james@ronanddubz.com',
    password: 'staff123',
    name: 'James Nathaniel Salvador',
    role: 'staff',
    status: 'Active',
  },
  {
    email: 'saina@ronanddubz.com',
    password: 'customer123',
    name: 'Saina Joy Aboyme',
    role: 'user',
    status: 'Active',
  },
]

async function upsertDemoUser(user) {
  const { data: existingUsers, error: listError } = await supabaseAdmin.auth.admin.listUsers()
  if (listError) {
    throw listError
  }

  const existing = existingUsers.users.find((u) => u.email === user.email)

  if (existing) {
    const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(existing.id, {
      password: user.password,
      email_confirm: true,
      app_metadata: { role: user.role },
      user_metadata: { name: user.name },
    })

    if (updateError) throw updateError

    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .upsert([{
        id: existing.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      }])

    if (profileError) throw profileError

    return
  }

  const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
    email: user.email,
    password: user.password,
    email_confirm: true,
    user_metadata: { name: user.name },
    app_metadata: { role: user.role },
  })

  if (createError) throw createError

  const { error: profileError } = await supabaseAdmin
    .from('profiles')
    .upsert([{
      id: created.user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    }])

  if (profileError) throw profileError
}

async function main() {
  for (const user of demoUsers) {
    await upsertDemoUser(user)
    console.log(`Seeded ${user.email}`)
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
