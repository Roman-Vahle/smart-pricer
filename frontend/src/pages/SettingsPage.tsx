import { useState, type SubmitEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import type { User } from '../types/auth'
import { changePassword, deleteAccount, saveProfile } from '../services/account'
import './SettingsPage.css'

type Section = 'profile' | 'password' | 'delete'
type Notice = { section: Section; message: string; failed: boolean }

export default function SettingsPage() {
    const { user } = useAuth()
    if (!user) {
        return (
            <main className="settings">
                <h1>Account settings</h1>
                <Link to="/login">Sign in to manage your account</Link>
            </main>
        )
    }
    return <AccountForms key={user.userId} user={user} />
}

function AccountForms({ user }: { user: User }) {
    const { updateAccount } = useAuth()
    const navigate = useNavigate()
    const [busy, setBusy] = useState<Section | null>(null)
    const [notice, setNotice] = useState<Notice | null>(null)
    const [confirming, setConfirming] = useState(false)

    function feedback(section: Section) {
        if (notice?.section !== section) return null
        return <p role={notice.failed ? 'alert' : 'status'}>{notice.message}</p>
    }

    async function submit(event: SubmitEvent<HTMLFormElement>, section: Section) {
        event.preventDefault()
        if (busy) return
        const form = event.currentTarget
        const fields = new FormData(form)
        const field = (name: string) => String(fields.get(name) ?? '')
        setNotice(null)
        setBusy(section)
        try {
            if (section === 'profile') {
                const name = field('userName').trim()
                const email = field('userEmail').trim()
                if (!name) throw new Error('Enter a username.')
                const saved = await saveProfile(name, email)
                updateAccount(saved)
                setNotice({ section, failed: false, message: 'Profile saved.' })
            } else if (section === 'password') {
                const current = field('currentPassword')
                const next = field('newPassword')
                if (!next.trim()) throw new Error('Choose a nonblank password.')
                if (next !== field('confirmation')) throw new Error('The new passwords do not match.')
                if (current === next) throw new Error('Choose a different password.')
                await changePassword(current, next)
                form.reset()
                setNotice({ section, failed: false, message: 'Password changed.' })
            } else {
                if (!confirming) return
                const password = field('deletePassword')
                if (!password.trim()) throw new Error('Enter your current password.')
                form.reset()
                await deleteAccount(password)
                updateAccount(null)
                navigate('/', { replace: true })
            }
        } catch (error) {
            const message = error instanceof Error && !(error instanceof TypeError)
                ? error.message : 'Connection interrupted. Refresh to check your account.'
            setNotice({ section, failed: true, message })
        } finally {
            setBusy(null)
        }
    }

    return (
        <main className="settings">
            <div className="breadcrumb"><Link to="/">Browse</Link> / Settings</div>
            <h1>Account settings</h1>

            <section>
                <div><h2>Profile</h2><p>Use this email to sign in.</p></div>
                <form key={JSON.stringify([user.userName, user.userEmail])}
                      onSubmit={e => submit(e, 'profile')} onInput={() => setNotice(null)}>
                    <fieldset disabled={busy !== null}>
                        <label>Username
                            <input name="userName" defaultValue={user.userName}
                                   autoComplete="username" maxLength={50} required />
                        </label>
                        <label>Email address
                            <input name="userEmail" type="email" defaultValue={user.userEmail}
                                   autoComplete="email" maxLength={254} required />
                        </label>
                        <button type="submit">{busy === 'profile' ? 'Saving…' : 'Save changes'}</button>
                    </fieldset>
                    {feedback('profile')}
                </form>
            </section>

            <section>
                <div><h2>Password</h2><p>Use at least 8 characters.</p></div>
                <form onSubmit={e => submit(e, 'password')} onInput={() => setNotice(null)}>
                    <fieldset disabled={busy !== null}>
                        <label>Current password
                            <input type="password" name="currentPassword" autoComplete="current-password" required />
                        </label>
                        <label>New password
                            <input type="password" name="newPassword" autoComplete="new-password" minLength={8} required />
                        </label>
                        <label>Confirm new password
                            <input type="password" name="confirmation" autoComplete="new-password" minLength={8} required />
                        </label>
                        <button type="submit">{busy === 'password' ? 'Updating…' : 'Change password'}</button>
                    </fieldset>
                    {feedback('password')}
                </form>
            </section>

            <section className="settings-delete">
                <div><h2>Delete account</h2><p>This permanently deletes your account, wishlists and price alerts.</p></div>
                {confirming ? (
                    <form onSubmit={e => submit(e, 'delete')} onInput={() => setNotice(null)}>
                        <fieldset disabled={busy !== null}>
                            <label>Current password for {user.userEmail}
                                <input name="deletePassword" type="password" autoComplete="current-password" required />
                            </label>
                            <div>
                                <button type="button" onClick={() => {
                                    setConfirming(false)
                                    setNotice(null)
                                }}>Cancel</button>
                                <button type="submit">{busy === 'delete' ? 'Deleting…' : 'Permanently delete'}</button>
                            </div>
                        </fieldset>
                        {feedback('delete')}
                    </form>
                ) : (
                    <button type="button" disabled={busy !== null}
                            onClick={() => setConfirming(true)}>Delete account…</button>
                )}
            </section>
        </main>
    )
}
