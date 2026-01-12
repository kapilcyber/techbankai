import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'
import { register } from '../config/api'
import './SignUp.css'

const SignUp = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    dob: '',
    state: '',
    city: '',
    pincode: '',
    employment_type: 'Guest User'
  })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [authError, setAuthError] = useState('')
  const navigate = useNavigate()
  const { isAuthenticated, setIsAuthenticated, setUserProfile } = useApp()

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true })
    }
  }, [isAuthenticated, navigate])

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const validatePassword = (password) => {
    return password.length >= 6
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))

    // Clear errors when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
    if (authError) {
      setAuthError('')
    }
  }

  const handleBlur = (e) => {
    const { name, value } = e.target
    let error = ''

    if (name === 'name') {
      if (!value) {
        error = 'Name is required'
      } else if (value.length < 2) {
        error = 'Name must be at least 2 characters'
      }
    } else if (name === 'email') {
      if (!value) {
        error = 'Email address is required'
      } else if (!validateEmail(value)) {
        error = 'Please enter a valid email address'
      }
    } else if (name === 'password') {
      if (!value) {
        error = 'Password is required'
      } else if (!validatePassword(value)) {
        error = 'Password must be at least 6 characters'
      }
    } else if (name === 'dob') {
      if (!value) {
        error = 'Date of birth is required'
      }
    } else if (name === 'state') {
      if (!value) {
        error = 'State is required'
      }
    } else if (name === 'city') {
      if (!value) {
        error = 'City is required'
      }
    } else if (name === 'pincode') {
      if (!value) {
        error = 'Pincode is required'
      } else if (!/^\d{6}$/.test(value)) {
        error = 'Pincode must be 6 digits'
      }
    }

    if (error) {
      setErrors(prev => ({
        ...prev,
        [name]: error
      }))
    }
  }

  const isFormValid = () => {
    return (
      formData.name.length >= 2 &&
      validateEmail(formData.email) &&
      validatePassword(formData.password) &&
      formData.dob &&
      formData.state &&
      formData.city &&
      /^\d{6}$/.test(formData.pincode)
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setAuthError('')

    // Validate all fields
    const newErrors = {}
    if (!formData.name || formData.name.length < 2) {
      newErrors.name = 'Name must be at least 2 characters'
    }
    if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address'
    }
    if (!validatePassword(formData.password)) {
      newErrors.password = 'Password must be at least 6 characters'
    }
    if (!formData.dob) {
      newErrors.dob = 'Date of birth is required'
    }
    if (!formData.state) {
      newErrors.state = 'State is required'
    }
    if (!formData.city) {
      newErrors.city = 'City is required'
    }
    if (!/^\d{6}$/.test(formData.pincode)) {
      newErrors.pincode = 'Pincode must be 6 digits'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setIsLoading(true)
    setAuthError('')

    try {
      const data = await register(formData)

      // Set user profile from response
      const userProfileData = {
        id: data.user?.id || data.user_id,
        name: data.user?.name || formData.name,
        email: data.user?.email || formData.email,
        mode: data.user?.mode || 'user',
        created_at: data.user?.created_at || new Date().toISOString()
      }

      setIsAuthenticated(true)
      setUserProfile(userProfileData)
      setIsLoading(false)

      // Redirect to login with success message
      navigate('/login', {
        state: { message: 'Account created successfully! Please login.' },
        replace: true
      })
    } catch (error) {
      console.error('Signup error:', error)
      setAuthError(error.message || 'Failed to create account. Please try again.')
      setIsLoading(false)
    }
  }

  return (
    <div className="signup-container">
      <div className="animated-background">
        <div className="gradient-orb orb-1"></div>
        <div className="gradient-orb orb-2"></div>
        <div className="gradient-orb orb-3"></div>
        <div className="gradient-orb orb-4"></div>
      </div>

      <motion.div
        className="signup-card"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <motion.div
          className="brand-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h1 className="brand-title">Techbank.Ai</h1>
          <p className="brand-tagline">Resume Screening Platform</p>
        </motion.div>

        <motion.h2
          className="signup-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          Create Your Account
        </motion.h2>

        <motion.p
          className="signup-subtitle"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          Join us to get started with your career journey
        </motion.p>

        <form onSubmit={handleSubmit} className="signup-form">
          {authError && (
            <motion.div
              className="auth-error-popup"
              initial={{ opacity: 0, scale: 0.9, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
            >
              <div className="error-content">
                <span className="error-icon">⚠️</span>
                <span>{authError}</span>
                <button type="button" className="close-error" onClick={() => setAuthError('')}>×</button>
              </div>
            </motion.div>
          )}

          <motion.div
            className="form-group"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="John Doe"
              className={errors.name ? 'error' : ''}
              autoComplete="name"
            />
            {errors.name && <span className="error-message">{errors.name}</span>}
          </motion.div>

          <motion.div
            className="form-group"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.45 }}
          >
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="example@gmail.com"
              className={errors.email ? 'error' : ''}
              autoComplete="email"
            />
            {errors.email && <span className="error-message">{errors.email}</span>}
          </motion.div>

          <motion.div
            className="form-group"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <label htmlFor="password">Password</label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Enter your password"
                className={errors.password ? 'error' : ''}
                autoComplete="new-password"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
            {errors.password && <span className="error-message">{errors.password}</span>}
          </motion.div>

          <motion.div
            className="form-group"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.55 }}
          >
            <label htmlFor="dob">Date of Birth</label>
            <input
              type="date"
              id="dob"
              name="dob"
              value={formData.dob}
              onChange={handleChange}
              onBlur={handleBlur}
              className={errors.dob ? 'error' : ''}
            />
            {errors.dob && <span className="error-message">{errors.dob}</span>}
          </motion.div>

          <div className="form-row">
            <motion.div
              className="form-group"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
            >
              <label htmlFor="state">State</label>
              <input
                type="text"
                id="state"
                name="state"
                value={formData.state}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="State"
                className={errors.state ? 'error' : ''}
                autoComplete="address-level1"
              />
              {errors.state && <span className="error-message">{errors.state}</span>}
            </motion.div>

            <motion.div
              className="form-group"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.65 }}
            >
              <label htmlFor="city">City</label>
              <input
                type="text"
                id="city"
                name="city"
                value={formData.city}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="City"
                className={errors.city ? 'error' : ''}
                autoComplete="address-level2"
              />
              {errors.city && <span className="error-message">{errors.city}</span>}
            </motion.div>
          </div>

          <motion.div
            className="form-group"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7 }}
          >
            <label htmlFor="pincode">Pincode</label>
            <input
              type="text"
              id="pincode"
              name="pincode"
              value={formData.pincode}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="123456"
              maxLength="6"
              className={errors.pincode ? 'error' : ''}
              autoComplete="postal-code"
            />
            {errors.pincode && <span className="error-message">{errors.pincode}</span>}
          </motion.div>

          <motion.button
            type="submit"
            className="signup-button"
            disabled={!isFormValid() || isLoading}
            whileHover={isFormValid() && !isLoading ? { scale: 1.02 } : {}}
            whileTap={isFormValid() && !isLoading ? { scale: 0.98 } : {}}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.75 }}
          >
            {isLoading ? 'Creating Account...' : 'Sign Up'}
          </motion.button>

          <motion.div
            className="signup-footer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <p>
              Already have an account?{' '}
              <Link to="/login" className="login-link">
                Login
              </Link>
            </p>
          </motion.div>
        </form>
      </motion.div>
    </div>
  )
}

export default SignUp

