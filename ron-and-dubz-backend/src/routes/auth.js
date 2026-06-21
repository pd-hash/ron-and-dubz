const express = require('express')
const router = express.Router()
const { supabase, supabaseAdmin } = require('../config/supabase')

// POST /auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' })
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    const user = data.user
    const token = data.session.access_token

    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('name, role, status')
      .eq('id', user.id)
      .maybeSingle()

    if (profileError) {
      return res.status(500).json({ message: profileError.message })
    }

    if (profile?.status === 'Disabled') {
      return res.status(403).json({ message: 'This account has been disabled' })
    }

    return res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: profile?.name ?? user.user_metadata?.name ?? user.email,
        role: profile?.role ?? user.app_metadata?.role ?? 'customer',
        status: profile?.status ?? 'Active',
      },
    })
  } catch (err) {
    return res.status(500).json({ message: 'Server error' })
  }
})

// POST /auth/signup
router.post('/signup', async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      middle_initial,
      email,
      contact_number,
      password,
      confirm_password,
    } = req.body

    if (!first_name || !last_name || !email || !contact_number || !password || !confirm_password) {
      return res.status(400).json({ message: 'All required fields must be filled out' })
    }

    if (password !== confirm_password) {
      return res.status(400).json({ message: 'Passwords do not match' })
    }

    const fullName = [first_name, middle_initial, last_name].filter(Boolean).join(' ').trim()

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${process.env.FRONTEND_URL}/login`,
        data: {
          first_name,
          last_name,
          middle_initial,
          name: fullName,
          contact_number,
          role: 'user',
        },
      },
    })

    if (error) {
      return res.status(400).json({ message: error.message })
    }

    if (!data.user) {
      return res.status(500).json({ message: 'Unable to create account' })
    }

    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .insert([{
        id: data.user.id,
        name: fullName,
        email,
        role: 'user',
        status: 'Active',
      }])

    if (profileError) {
      await supabaseAdmin.auth.admin.deleteUser(data.user.id, false)
      return res.status(500).json({ message: profileError.message })
    }

    return res.status(201).json({
      message: 'Account created. Check your email to verify your account.',
      data: {
        id: data.user.id,
        email: data.user.email,
        name: fullName,
      },
    })
  } catch (err) {
    return res.status(500).json({ message: 'Server error' })
  }
})

// POST /auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body

    if (!email) {
      return res.status(400).json({ message: 'Email is required' })
    }

    const redirectTo = `${process.env.FRONTEND_URL}/login/customer`
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo,
    })

    if (error) {
      return res.status(400).json({ message: error.message })
    }

    return res.json({
      message: 'Password reset link sent. Check your email inbox.',
    })
  } catch (err) {
    return res.status(500).json({ message: 'Server error' })
  }
})

// POST /auth/logout
router.post('/logout', async (req, res) => {
  try {
    await supabase.auth.signOut()
    return res.json({ message: 'Logged out successfully' })
  } catch (err) {
    return res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
