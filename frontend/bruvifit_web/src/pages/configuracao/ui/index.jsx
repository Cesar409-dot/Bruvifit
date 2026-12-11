import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { PageHeader } from '../../../components/layout/PageHeader.jsx'
import { Button } from '../../../components/ui/Button.jsx'
import { StatusPanel } from '../../../components/ui/StatusPanel.jsx'
import { TextField } from '../../../components/ui/TextField.jsx'
import { useSettings } from '../model/use-settings.js'
import { apiClient } from '../../../shared/api/axios-client.js'
import styles from './settings.module.css'

function EmailNotificationPreference() {
  const [enabled, setEnabled] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function loadPreference() {
    setLoading(true)
    setError('')
    let active = true
    try {
      const { data } = await apiClient.get('/api/auth/me/notificacoes-email')
      if (active) { setEnabled(Boolean(data?.habilitadas)); setLoaded(true) }
    } catch {
      if (active) { setLoaded(false); setError('Não foi possível carregar essa preferência.') }
    } finally { if (active) setLoading(false) }
    return () => { active = false }
  }
  useEffect(() => {
    const timer = window.setTimeout(() => { loadPreference() }, 0)
    return () => window.clearTimeout(timer)
  }, [])

  async function toggle() {
    if (loading || saving || !loaded) return
    setSaving(true)
    setError('')
    try {
      const { data } = await apiClient.put('/api/auth/me/notificacoes-email', { habilitadas: !enabled })
      setEnabled(Boolean(data?.habilitadas))
    } catch {
      setError('Não foi possível salvar a preferência. Tente novamente.')
    } finally {
      setSaving(false)
    }
  }

  return <>
    <div className={styles.preference}>
      <div><strong id="email-alert-label">Notificações por e-mail</strong><span id="email-alert-description">Receba um e-mail quando um produto atingir ou ficar abaixo do estoque mínimo.</span></div>
      <button type="button" role="switch" aria-checked={enabled} aria-labelledby="email-alert-label"
        aria-describedby="email-alert-description" disabled={loading || saving || !loaded} onClick={toggle}
        className={`${styles.switch} ${enabled ? styles.switchOn : ''}`}>
        <span className={styles.knob} />
      </button>
    </div>
    {error && <p className={styles.helper} role="alert">{error} <button type="button" onClick={loadPreference}>Tentar novamente</button></p>}
  </>
}

export function SettingsPage() {
  const navigate = useNavigate()
  const { hash, key } = useLocation()
  const model = useSettings(() => navigate('/acesso?motivo=senha-alterada', { replace: true }))
  const [visible, setVisible] = useState({})
  const busy = model.savingProfile || model.savingPassword

  useEffect(() => {
    if (hash === '#dados-pessoais') {
      document.getElementById('dados-pessoais')?.scrollIntoView({ block: 'start' })
      document.getElementById('profile-info-title')?.focus({ preventScroll: true })
    }
  }, [hash, key])

  return <main className={styles.page} data-settings-page>
    <PageHeader titulo="Configurações" subtitulo="Gerencie seus dados pessoais e a segurança da sua conta" />
    {model.feedback && <StatusPanel variante={model.feedback.tone === 'error' ? 'erro' : 'sucesso'} titulo={model.feedback.title}>{model.feedback.message}</StatusPanel>}
    <section id="dados-pessoais" className={styles.panel} aria-labelledby="profile-info-title" aria-busy={model.loading}>
      <h2 id="profile-info-title" tabIndex={-1}>Dados pessoais</h2>
      {model.loading && <p role="status" className={styles.helper}>Carregando seus dados…</p>}
      <form className={styles.formStack} onSubmit={model.saveProfile} noValidate>
        <div className={styles.grid3}>
          <TextField id="profile-name" label="Nome" obrigatorio placeholder="Seu nome completo" value={model.profile.nome} onChange={event => model.updateProfile('nome', event.target.value)} erro={model.profileErrors.nome} maxLength={45} autoComplete="name" disabled={!model.loaded || busy} />
          <TextField id="profile-email" label="E-mail" obrigatorio type="email" placeholder="nome@exemplo.com" value={model.profile.email} onChange={event => model.updateProfile('email', event.target.value)} erro={model.profileErrors.email} maxLength={45} autoComplete="email" disabled={!model.loaded || busy} />
          <TextField id="profile-phone" label="Telefone" opcionalTag type="tel" value={model.profile.telefone} disabled ajuda="Ainda não disponível no cadastro da conta." />
        </div>
        <div><Button type="submit" loading={model.savingProfile} loadingLabel="Salvando…" disabled={!model.loaded || busy}>Salvar perfil</Button></div>
      </form>
    </section>
    <section className={styles.panel} aria-labelledby="change-password-title">
      <h2 id="change-password-title">Alterar senha</h2>
      <form className={styles.formStack} onSubmit={model.changePassword} noValidate>
        <p className={styles.helper}>Ao alterar a senha, todas as sessões serão encerradas. Entre novamente com a nova senha.</p>
        <div className={styles.grid3}>
          { [['atual', 'Senha atual'], ['nova', 'Nova senha'], ['confirmacao', 'Confirmar nova senha']].map(([field, label]) => {
            const Icon = visible[field] ? EyeOff : Eye
            return <div className={styles.passwordField} key={field}>
              <label htmlFor={`password-${field}`}>{label} <span aria-hidden="true">*</span></label>
              <div className={styles.passwordControl}>
                <input id={`password-${field}`} required disabled={busy} type={visible[field] ? 'text' : 'password'} placeholder="Digite sua senha" value={model.password[field]} onChange={event => model.updatePassword(field, event.target.value)} autoComplete={field === 'atual' ? 'current-password' : 'new-password'} aria-invalid={model.passwordError ? true : undefined} aria-describedby={model.passwordError ? 'password-validation-error password-requirements' : 'password-requirements'} />
                <button type="button" aria-label={`${visible[field] ? 'Ocultar' : 'Mostrar'} ${label.toLowerCase()}`} aria-pressed={!!visible[field]} onClick={() => setVisible(current => ({ ...current, [field]: !current[field] }))}><Icon size={18} aria-hidden="true" /></button>
              </div>
            </div>
          }) }
        </div>
        {model.passwordError && <p id="password-validation-error" className={styles.fieldError} role="alert">{model.passwordError}</p>}
        <p id="password-requirements" className={styles.helper}>Mínimo de 8 caracteres, com maiúscula, minúscula, número e símbolo. A confirmação deve ser igual à nova senha.</p>
        <div><Button type="submit" loading={model.savingPassword} loadingLabel="Alterando…" disabled={busy}><LockKeyhole size={17} aria-hidden="true" /> Alterar senha</Button></div>
      </form>
    </section>
    <section className={styles.panel} aria-labelledby="notifications-title">
      <h2 id="notifications-title">Alertas e notificações</h2>
      <div className={styles.grid2}>
        <div className={styles.preference}>
          <div><strong id="system-alert-label">Alertas no sistema</strong><span id="system-alert-description">Alertas de estoque baixo aparecem no sino de notificações.</span></div>
          <button type="button" role="switch" aria-checked="true" aria-labelledby="system-alert-label" aria-describedby="system-alert-description" disabled className={`${styles.switch} ${styles.switchOn}`}><span className={styles.knob} /></button>
        </div>
        <EmailNotificationPreference />
      </div>
      <p className={styles.helper}>A preferência é salva na sua conta. Desativá-la interrompe novos envios; alertas internos continuam no sino.</p>
    </section>
  </main>
}
