import React, { useState, useEffect } from 'react';
import { Save, Key, Bell, Briefcase, Mail, Smartphone, Monitor } from 'lucide-react';
import { useElectronQuery } from '../../hooks/useElectronQuery';

export default function Settings() {
  const { data: currentSettings, isLoading, refetch } = useElectronQuery('getSettings');
  const [machineId, setMachineId] = useState('LOADING...');
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    theme: 'dark',
    companyName: '',
    bossName: '',
    bossEmail: '',
    bossPhone: '',
    smtp: { host: '', port: 587, user: '', pass: '' },
    notifications: {
      threeDaysBefore: true,
      oneDayBefore: true,
      sameDay: true,
      overdue: true,
      soundEnabled: true,
      workingHoursStart: 9,
      workingHoursEnd: 18,
      overdueIntervalHours: 2,
      alwaysNotifyUrgentOutsideHours: true
    },
    emailAlerts: false,
    whatsappAlerts: false,
    telegramAlerts: false,
    telegram: { botToken: '', chatId: '' },
    callmebot: { apiKey: '' },
    launchOnStartup: true
  });

  useEffect(() => {
    window.api.getMachineId().then(setMachineId).catch(() => setMachineId('ERROR'));
  }, []);

  useEffect(() => {
    if (currentSettings) {
      setFormData({
        theme: currentSettings.theme || 'dark',
        companyName: currentSettings.companyName || '',
        bossName: currentSettings.bossName || '',
        bossEmail: currentSettings.bossEmail || '',
        bossPhone: currentSettings.bossPhone || '',
        smtp: currentSettings.smtp || { host: '', port: 587, user: '', pass: '' },
        notifications: currentSettings.notifications || {
          threeDaysBefore: true,
          oneDayBefore: true,
          sameDay: true,
          overdue: true,
          soundEnabled: true,
          workingHoursStart: 9,
          workingHoursEnd: 18,
          overdueIntervalHours: 2,
          alwaysNotifyUrgentOutsideHours: true
        },
        emailAlerts: !!currentSettings.emailAlerts,
        whatsappAlerts: !!currentSettings.whatsappAlerts,
        telegramAlerts: !!currentSettings.telegramAlerts,
        telegram: currentSettings.telegram || { botToken: '', chatId: '' },
        callmebot: currentSettings.callmebot || { apiKey: '' },
        launchOnStartup: !!currentSettings.launchOnStartup
      });
    }
  }, [currentSettings]);

  const handleChange = (section, field, value) => {
    setFormData(prev => {
      if (section) {
        return { ...prev, [section]: { ...prev[section], [field]: value } };
      }
      return { ...prev, [field]: value };
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await window.api.updateSettings(formData);
      alert('Settings saved successfully.');
      refetch();
    } catch (err) {
      alert('Error saving settings: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <div style={{ padding: '2rem', color: 'var(--text-muted)' }}>Loading settings...</div>;

  return (
    <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', height: '100%', overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.25rem' }}>
            System Settings
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Configure application preferences, notifications, and alerts.
          </p>
        </div>
        <button 
          onClick={handleSave} 
          disabled={isSaving}
          style={{
            background: 'var(--primary)',
            color: '#fff',
            border: 'none',
            borderRadius: 'var(--radius-md)',
            padding: '0.75rem 1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.9rem',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'opacity 0.2s'
          }}
        >
          <Save size={18} />
          {isSaving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', paddingBottom: '2rem' }}>
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          <Section icon={<Monitor />} title="Appearance & System">
            <Toggle label="Dark Mode" description="Switch between light and dark themes" checked={formData.theme === 'dark'} onChange={(v) => handleChange(null, 'theme', v ? 'dark' : 'light')} />
            <Toggle label="Launch on Startup" description="Start silently when Windows boots" checked={formData.launchOnStartup} onChange={(v) => handleChange(null, 'launchOnStartup', v)} />
          </Section>

          <Section icon={<Briefcase />} title="Company & Manager">
            <Input label="Company Name" value={formData.companyName} onChange={(e) => handleChange(null, 'companyName', e.target.value)} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
              <Input label="Manager Name" value={formData.bossName} onChange={(e) => handleChange(null, 'bossName', e.target.value)} />
              <Input label="Manager Phone" type="tel" placeholder="+91..." value={formData.bossPhone} onChange={(e) => handleChange(null, 'bossPhone', e.target.value)} />
            </div>
            <div style={{ marginTop: '1rem' }}>
              <Input label="Manager Email" type="email" value={formData.bossEmail} onChange={(e) => handleChange(null, 'bossEmail', e.target.value)} />
            </div>
          </Section>

          <Section icon={<Bell />} title="Notification Preferences">
            <Toggle label="3-Day Reminder" checked={formData.notifications.threeDaysBefore} onChange={(v) => handleChange('notifications', 'threeDaysBefore', v)} />
            <Toggle label="1-Day Reminder" checked={formData.notifications.oneDayBefore} onChange={(v) => handleChange('notifications', 'oneDayBefore', v)} />
            <Toggle label="Same-Day Alert" checked={formData.notifications.sameDay} onChange={(v) => handleChange('notifications', 'sameDay', v)} />
            <Toggle label="Overdue Alerts" checked={formData.notifications.overdue} onChange={(v) => handleChange('notifications', 'overdue', v)} />
            <Toggle label="Sound Alerts" checked={formData.notifications.soundEnabled} onChange={(v) => handleChange('notifications', 'soundEnabled', v)} />
            <Toggle label="24/7 Urgent Alerts" description="Notify for overdue even outside working hours" checked={formData.notifications.alwaysNotifyUrgentOutsideHours} onChange={(v) => handleChange('notifications', 'alwaysNotifyUrgentOutsideHours', v)} />
          </Section>

        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          <Section icon={<Mail />} title="Email & SMTP (For Alerts)">
            <Toggle label="Enable Email Alerts" checked={formData.emailAlerts} onChange={(v) => handleChange(null, 'emailAlerts', v)} />
            {formData.emailAlerts && (
              <div style={{ marginTop: '1rem', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <Input label="SMTP Host" value={formData.smtp.host} onChange={(e) => handleChange('smtp', 'host', e.target.value)} placeholder="smtp.gmail.com" />
                  <Input label="SMTP Port" type="number" value={formData.smtp.port} onChange={(e) => handleChange('smtp', 'port', parseInt(e.target.value) || 587)} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
                  <Input label="SMTP Username" value={formData.smtp.user} onChange={(e) => handleChange('smtp', 'user', e.target.value)} />
                  <Input label="App Password" type="password" value={formData.smtp.pass} onChange={(e) => handleChange('smtp', 'pass', e.target.value)} />
                </div>
              </div>
            )}
          </Section>

          <Section icon={<Smartphone />} title="WhatsApp & Telegram">
            <Toggle label="Enable WhatsApp Alerts" checked={formData.whatsappAlerts} onChange={(v) => handleChange(null, 'whatsappAlerts', v)} />
            {formData.whatsappAlerts && (
              <div style={{ marginTop: '1rem', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <Input label="CallMeBot API Key" placeholder="Leave empty if using native QR" value={formData.callmebot.apiKey} onChange={(e) => handleChange('callmebot', 'apiKey', e.target.value)} />
              </div>
            )}

            <div style={{ marginTop: '1.5rem' }}>
              <Toggle label="Enable Telegram Alerts" checked={formData.telegramAlerts} onChange={(v) => handleChange(null, 'telegramAlerts', v)} />
              {formData.telegramAlerts && (
                <div style={{ marginTop: '1rem', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <Input label="Bot Token" value={formData.telegram.botToken} onChange={(e) => handleChange('telegram', 'botToken', e.target.value)} />
                  <div style={{ marginTop: '1rem' }}>
                    <Input label="Chat ID" value={formData.telegram.chatId} onChange={(e) => handleChange('telegram', 'chatId', e.target.value)} />
                  </div>
                </div>
              )}
            </div>
          </Section>

          <Section icon={<Key />} title="Licensing">
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px dashed rgba(255,255,255,0.1)' }}>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Hardware Machine ID</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <code style={{ color: 'var(--primary)', fontWeight: 600, letterSpacing: '1px' }}>{machineId}</code>
                <button 
                  onClick={() => navigator.clipboard.writeText(machineId)}
                  style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-main)', padding: '0.4rem 0.8rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}
                >
                  Copy
                </button>
              </div>
            </div>
          </Section>

        </div>
      </div>
    </div>
  );
}

function Section({ icon, title, children }) {
  return (
    <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(255, 255, 255, 0.05)', overflow: 'hidden' }}>
      <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-main)' }}>
        {React.cloneElement(icon, { size: 20, color: 'var(--primary)' })}
        <h2 style={{ fontSize: '1.1rem', fontWeight: 600, margin: 0 }}>{title}</h2>
      </div>
      <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {children}
      </div>
    </div>
  );
}

function Toggle({ label, description, checked, onChange }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <div style={{ fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 500 }}>{label}</div>
        {description && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{description}</div>}
      </div>
      <label style={{ position: 'relative', display: 'inline-block', width: '44px', height: '24px' }}>
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} style={{ opacity: 0, width: 0, height: 0 }} />
        <span style={{
          position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: checked ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
          transition: '.2s', borderRadius: '24px'
        }}>
          <span style={{
            position: 'absolute', content: '""', height: '18px', width: '18px', left: '3px', bottom: '3px',
            backgroundColor: '#fff', transition: '.2s', borderRadius: '50%',
            transform: checked ? 'translateX(20px)' : 'translateX(0)'
          }} />
        </span>
      </label>
    </div>
  );
}

function Input({ label, type = 'text', value, onChange, placeholder }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
      <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>{label}</label>
      <input 
        type={type} 
        value={value} 
        onChange={onChange} 
        placeholder={placeholder}
        style={{
          width: '100%',
          background: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: 'var(--radius-md)',
          padding: '0.65rem 0.8rem',
          color: 'var(--text-main)',
          fontSize: '0.9rem',
          outline: 'none',
          fontFamily: 'inherit'
        }} 
      />
    </div>
  );
}
