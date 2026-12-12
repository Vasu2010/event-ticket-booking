
import { useState } from 'react'

function Login({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    const endpoint = isLogin ? 'login' : 'register'

    const body = isLogin
      ? { email: email.trim().toLowerCase(), password }
      : { name: name.trim(), email: email.trim().toLowerCase(), password }

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/auth/${endpoint}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          typeof data.detail === 'string'
            ? data.detail
            : JSON.stringify(data.detail || 'Something went wrong')
        )
      }

      if (isLogin) {
        if (!data.access_token || !data.user) {
          throw new Error('Invalid login response from server.')
        }

        localStorage.setItem('token', data.access_token)
        localStorage.setItem('user', JSON.stringify(data.user))

        setMessage('Login successful!')

        onLoginSuccess?.(data.user)
      } else {
        setMessage('Account created successfully! Please login.')
        setIsLogin(true)
        setPassword('')
      }
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#faf8f5] px-5 py-12 text-[#302b35]">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-stone-200 bg-white shadow-2xl shadow-stone-300/40 md:grid-cols-2">

        <div className="relative hidden min-h-[620px] overflow-hidden bg-[#eae3f2] p-12 md:flex md:flex-col md:justify-between">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#cbb8e6]/60 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-[#e9cbd4]/70 blur-3xl" />

          <a href="#" className="relative z-10 text-3xl font-black tracking-tight">
            evently<span className="text-[#a994d6]">.</span>
          </a>

          <div className="relative z-10">
            <img
              src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1000"
              alt="People enjoying an event"
              className="h-64 w-full rounded-[1.5rem] object-cover shadow-xl"
            />

            <h2 className="mt-9 font-serif text-4xl italic leading-tight text-[#514465]">
              Every great memory starts somewhere.
            </h2>

            <p className="mt-4 max-w-sm text-sm leading-7 text-[#796c89]">
              Discover beautiful experiences, connect with people
              and make every moment count.
            </p>
          </div>

          <p className="relative z-10 text-xs tracking-wide text-[#897a9b]">
            DISCOVER · EXPERIENCE · REMEMBER
          </p>
        </div>

        <div className="flex flex-col justify-center p-7 sm:p-12">
          <div className="mb-9 md:hidden">
            <a href="#" className="text-3xl font-black tracking-tight">
              evently<span className="text-[#a994d6]">.</span>
            </a>
          </div>

          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a18acb]">
            {isLogin ? 'WELCOME BACK' : 'JOIN OUR COMMUNITY'}
          </p>

          <h1 className="mt-4 font-serif text-4xl italic sm:text-5xl">
            {isLogin ? 'Lovely to see you.' : 'Your story starts here.'}
          </h1>

          <p className="mt-4 text-sm leading-7 text-stone-500">
            {isLogin
              ? 'Sign in to discover experiences waiting for you.'
              : 'Create your account and find your next favourite experience.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-9 space-y-5">
            {!isLogin && (
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Full name
                </label>
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full rounded-xl border border-stone-200 bg-[#faf8f5] px-4 py-3.5 text-sm outline-none transition focus:border-[#a994d6] focus:ring-4 focus:ring-[#a994d6]/10"
                />
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Email address
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-stone-200 bg-[#faf8f5] px-4 py-3.5 text-sm outline-none transition focus:border-[#a994d6] focus:ring-4 focus:ring-[#a994d6]/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Password
              </label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-xl border border-stone-200 bg-[#faf8f5] px-4 py-3.5 text-sm outline-none transition focus:border-[#a994d6] focus:ring-4 focus:ring-[#a994d6]/10"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#a994d6] py-4 text-sm font-bold text-white shadow-lg shadow-purple-200 transition hover:-translate-y-0.5 hover:bg-[#9279c4] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? 'Please wait...'
                : isLogin
                  ? 'Sign in to Evently ↗'
                  : 'Create my account ↗'}
            </button>
          </form>

          {message && (
            <p className="mt-5 rounded-xl bg-[#eee8f6] p-3 text-center text-sm text-[#66547e]">
              {message}
            </p>
          )}

          <div className="mt-8 border-t border-stone-100 pt-7 text-center text-sm text-stone-500">
            {isLogin ? "Don't have an account?" : 'Already have an account?'}

            <button
              onClick={() => {
                setIsLogin(!isLogin)
                setMessage('')
              }}
              className="ml-2 font-bold text-[#9279c4] transition hover:text-[#705b91]"
            >
              {isLogin ? 'Create account' : 'Sign in'}
            </button>
          </div>

          <p className="mt-8 text-center text-xs text-stone-400">
            Made for moments worth remembering. ♡
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
