import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ClipboardList, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import axios from 'axios'

export function LoginPage() {
  const { token, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (token) return <Navigate to="/dashboard" replace />

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Informe email e senha.')
      return
    }

    setSubmitting(true)
    try {
      await login(email.trim(), password)
      const destination = (location.state as { from?: string } | null)?.from ?? '/dashboard'
      navigate(destination, { replace: true })
    } catch (caught) {
      if (axios.isAxiosError(caught)) {
        setError(caught.response?.data?.error?.message ?? 'Nao foi possivel entrar.')
      } else {
        setError('Nao foi possivel entrar.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="login-page">
      <section className="login-brand">
        <div className="login-logo"><ClipboardList size={28} /></div>
        <h1>QA Testing Platform</h1>
        <p>Laboratorio profissional para testes funcionais, automatizados e de API.</p>
      </section>
      <section className="login-panel">
        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div>
            <span className="eyebrow">Acesso ao sistema</span>
            <h2>Entre na sua conta</h2>
          </div>

          {error && <div className="alert alert-error" role="alert">{error}</div>}

          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="nome@empresa.com"
              autoComplete="email"
              required
            />
          </label>

          <label>
            Senha
            <div className="password-field">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Digite sua senha"
                autoComplete="current-password"
                required
              />
              <button type="button" onClick={() => setShowPassword((current) => !current)} aria-label="Mostrar ou ocultar senha">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>

          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? 'Entrando...' : 'Entrar'}
          </button>

          <div className="demo-credentials">
            <strong>Credenciais de demonstracao</strong>
            <span>admin@qa.local</span>
            <span>Senha: Admin@123</span>
          </div>
        </form>
      </section>
    </div>
  )
}
