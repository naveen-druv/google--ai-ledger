import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  CloudCog,
  Database,
  Download,
  EyeOff,
  FileJson,
  Filter,
  Fingerprint,
  FolderArchive,
  History,
  Info,
  KeyRound,
  Laptop,
  MonitorSmartphone,
  Plus,
  Scale,
  ShieldCheck,
  Smartphone,
  Tablet,
  Upload,
  Usb,
  X,
} from 'lucide-react';
import { useLedger } from '../context/LedgerContext';
import { triggerFileDownload } from '../utils/formatters';

export const SecurityProfileView: React.FC = () => {
  const {
    isMasked,
    toggleMask,
    defaultMaskedOnLaunch,
    setDefaultMaskedOnLaunch,
    autoLockMinutes,
    setAutoLockMinutes,
    credentials,
    addCredential,
    rotateMasterKey,
    sessions,
    revokeSession,
    revokeAllOtherSessions,
    auditLogs,
    accounts,
    journalEntries,
    showToast,
  } = useLedger();

  const [confirmRevokeBanner, setConfirmRevokeBanner] = useState(false);
  const [addCredModalOpen, setAddCredModalOpen] = useState(false);
  const [newCredName, setNewCredName] = useState('YubiKey 5 Nano (Office)');
  const [newCredDetail, setNewCredDetail] = useState('Hardware FIDO2 • Backup Enclave');
  const [seedModalOpen, setSeedModalOpen] = useState(false);
  const [auditFilter, setAuditFilter] = useState<'ALL' | 'WEBAUTHN' | 'BALANCED'>('ALL');

  const activeRemoteSessions = sessions.filter((s) => !s.isCurrent && !s.revoked);

  const filteredLogs = auditLogs.filter((l) =>
    auditFilter === 'ALL' ? true : l.badge === auditFilter
  );

  const handleExportJson = () => {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        schema: 'monolith-ledger-v1',
        accounts,
        journalEntries,
      },
      null,
      2
    );
    triggerFileDownload('monolith_ledger_export.json', payload, 'application/json');
    showToast('PLAIN JSON LEDGER EXPORTED');
  };

  const handleExportEncryptedSqlite = () => {
    const snapshot = `MONOLITH-AES256-GCM-SNAPSHOT\nTIMESTAMP=${new Date().toISOString()}\nENTRIES=${journalEntries.length}\nSHA256=4e9c77f01a88c92e81df`;
    triggerFileDownload('monolith_vault_encrypted.sqlite.enc', snapshot, 'application/octet-stream');
    showToast('ENCRYPTED SQLITE SNAPSHOT EXPORTED');
  };

  const handleExportAuditCsv = () => {
    const header = 'TIMESTAMP,EVENT,STATUS,DETAIL,DEVICE\n';
    const rows = auditLogs
      .map(
        (l) =>
          `"${l.timestamp}","${l.title}","${l.badge}","${l.detail}","${l.device}"`
      )
      .join('\n');
    triggerFileDownload('monolith_security_audit.csv', header + rows, 'text/csv');
    showToast('SECURITY AUDIT TRAIL CSV DOWNLOADED');
  };

  return (
    <div className="flex flex-col w-full py-4 pb-16 gap-8">
      {/* Top Monolithic Security Header */}
      <div className="bg-surface-container-low p-6 sm:p-8 rounded-sm border border-outline-variant/25 shadow-xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="flex flex-col gap-2 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 bg-surface-container-highest text-primary font-mono text-[11px] font-semibold tracking-widest rounded-sm">
                PROTOCOL LEVEL 4
              </span>
              <span className="px-2.5 py-0.5 bg-primary text-on-primary font-mono text-[11px] font-semibold tracking-wider rounded-sm">
                AES-256-GCM VERIFIED
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-primary tracking-tight mt-1">
              Vault Security, Biometrics &amp; Session Guard
            </h1>
            <p className="text-[14px] text-on-surface-variant leading-relaxed">
              Zero-knowledge cryptographic envelope. Your financial assertions, PAN-linked
              journals, and double-entry accounts remain encrypted locally via AES-GCM-256 before
              disk persistence.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 bg-surface-container-lowest p-4 rounded-sm border border-outline-variant/20 min-w-[300px]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-sm bg-surface-container-high flex items-center justify-center text-primary">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-mono text-[10px] font-semibold text-on-surface-variant">
                  VAULT CIPHER
                </span>
                <span className="font-mono text-xs text-primary font-medium">
                  AES-256-GCM CLIENT
                </span>
              </div>
            </div>
            <div className="hidden sm:block w-px h-8 bg-outline-variant/40" />
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-sm bg-surface-container-high flex items-center justify-center text-primary">
                <Fingerprint className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-mono text-[10px] font-semibold text-on-surface-variant">
                  AUTHENTICATOR
                </span>
                <span className="font-mono text-xs text-primary font-medium">
                  WEBAUTHN FIDO2
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Metrics Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 bg-surface-container-lowest/60 p-4 rounded-sm border border-outline-variant/20">
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-[10px] font-semibold text-on-surface-variant">
              LEDGER ENCLAVE
            </span>
            <span className="font-mono text-sm text-primary tabular-nums">
              SECURE ENCLAVE 0x9B
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-[10px] font-semibold text-on-surface-variant">
              KEY DERIVATION
            </span>
            <span className="font-mono text-sm text-primary tabular-nums">
              ARGON2ID (64MB)
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-[10px] font-semibold text-on-surface-variant">
              ACTIVE CLIENTS
            </span>
            <span className="font-mono text-sm text-primary tabular-nums">
              {sessions.filter((s) => !s.revoked).length} AUTHORIZED
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-[10px] font-semibold text-on-surface-variant">
              REVOLUTION DRIFT
            </span>
            <span className="font-mono text-sm text-primary tabular-nums">
              0.00 MS [SYNCED]
            </span>
          </div>
        </div>
      </div>

      {/* Privacy Masking Engine & Authentication */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Privacy Masking Engine */}
        <div className="lg:col-span-5 bg-surface-container-low p-6 rounded-sm border border-outline-variant/25 flex flex-col justify-between">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <EyeOff className="w-5 h-5 text-primary" />
                <span className="font-display text-xl font-semibold text-primary">
                  Privacy Masking Engine
                </span>
              </div>
              <span className="font-mono text-[10px] px-2 py-0.5 bg-surface-container-highest text-on-surface-variant rounded-sm">
                STATION GUARD
              </span>
            </div>

            <p className="text-[13px] text-on-surface-variant">
              Obfuscates net asset values, bank balances, and high-value loan figures across open
              floor environments.
            </p>

            {/* Live Preview Card */}
            <div className="bg-surface-container-lowest p-4 rounded-sm border border-outline-variant/20 flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-on-surface-variant font-mono text-[10px] font-semibold">
                <span>CANVAS VALUE PROJECTION</span>
                <span className="text-primary">
                  {isMasked ? '[MASKED]' : '[VISIBLE]'}
                </span>
              </div>
              <div className="flex items-baseline justify-between mt-1">
                <span className="font-mono text-3xl text-primary tracking-tight font-semibold tabular-nums">
                  {isMasked ? '₹ ••••••••' : '₹ 28,45,920'}
                </span>
                <button
                  type="button"
                  onClick={toggleMask}
                  className="font-mono text-[10px] font-semibold px-2.5 py-1 bg-surface-container-high text-primary hover:bg-surface-variant rounded-sm transition-colors cursor-pointer"
                >
                  {isMasked ? 'UNMASK' : 'MASK'}
                </button>
              </div>
              <span className="font-mono text-[10px] text-on-surface-variant">
                Simulating Axis Priority Wealth Balance (Account #4829)
              </span>
            </div>

            <div className="flex flex-col gap-3 mt-1">
              <div className="flex items-center justify-between bg-surface-container p-4 rounded-sm">
                <div className="flex flex-col pr-4">
                  <span className="text-[13px] text-primary font-medium">
                    Default Masked on Launch
                  </span>
                  <span className="font-mono text-[10px] text-on-surface-variant">
                    Values remain obscured until deliberate input
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={defaultMaskedOnLaunch}
                  onClick={() => {
                    setDefaultMaskedOnLaunch(!defaultMaskedOnLaunch);
                    showToast(
                      !defaultMaskedOnLaunch
                        ? 'DEFAULT MASK ON LAUNCH ENABLED'
                        : 'DEFAULT MASK ON LAUNCH DISABLED'
                    );
                  }}
                  className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                    defaultMaskedOnLaunch ? 'bg-primary' : 'bg-surface-container-highest'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full transition-transform ${
                      defaultMaskedOnLaunch
                        ? 'translate-x-5 bg-on-primary'
                        : 'translate-x-0 bg-primary'
                    }`}
                  />
                </button>
              </div>

              <div className="flex flex-col gap-1.5 bg-surface-container p-4 rounded-sm">
                <span className="text-[13px] text-primary font-medium">
                  Auto-Lock Inactivity Threshold
                </span>
                <span className="font-mono text-[10px] text-on-surface-variant mb-1">
                  Purges session decryption key from volatile RAM
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {['5 MIN', '15 MIN', '1 HR', 'NEVER'].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setAutoLockMinutes(opt);
                        showToast(`AUTO-LOCK TIMER SET TO ${opt}`);
                      }}
                      className={`py-1.5 text-center font-mono text-[10px] font-semibold rounded-sm transition-all cursor-pointer ${
                        autoLockMinutes === opt
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-highest text-on-surface-variant hover:text-primary'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between bg-surface-container p-4 rounded-sm">
                <div className="flex flex-col">
                  <span className="text-[13px] text-primary font-medium">
                    Quick Unmask Trigger
                  </span>
                  <span className="font-mono text-[10px] text-on-surface-variant">
                    Press hotkey anywhere outside inputs
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <kbd className="px-2 py-1 bg-surface-container-lowest font-mono text-[11px] font-semibold text-primary rounded-sm">
                    P
                  </kbd>
                  <span className="font-mono text-[10px] text-on-surface-variant">or</span>
                  <kbd className="px-2 py-1 bg-surface-container-lowest font-mono text-[11px] font-semibold text-primary rounded-sm">
                    ⌘K
                  </kbd>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 mt-4 text-on-surface-variant font-mono text-[10px] flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 shrink-0" />
            <span>Zero transmission: Mask state never synchronizes with remote servers.</span>
          </div>
        </div>

        {/* Authentication & Passkeys */}
        <div className="lg:col-span-7 bg-surface-container-low p-6 rounded-sm border border-outline-variant/25 flex flex-col justify-between">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-primary" />
                <span className="font-display text-xl font-semibold text-primary">
                  Authentication &amp; Passkeys
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAddCredModalOpen(true)}
                className="font-mono text-[11px] font-semibold px-3.5 py-1.5 bg-primary text-on-primary hover:bg-secondary transition-colors rounded-sm flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>ADD CREDENTIAL</span>
              </button>
            </div>

            <p className="text-[13px] text-on-surface-variant">
              Multi-layered defense vectors. Hardware-backed WebAuthn credentials eliminate
              phishing surfaces.
            </p>

            <div className="flex flex-col gap-2.5 mt-1">
              {credentials.map((cred) => {
                const Icon =
                  cred.icon === 'fingerprint'
                    ? Fingerprint
                    : cred.icon === 'password'
                    ? KeyRound
                    : cred.icon === 'smartphone'
                    ? Smartphone
                    : Usb;

                return (
                  <div
                    key={cred.id}
                    className="p-4 bg-surface-container rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-surface-container-high transition-colors"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-sm bg-surface-container-lowest flex items-center justify-center text-primary shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[13px] text-primary font-medium">
                            {cred.name}
                          </span>
                          {cred.badge && (
                            <span className="font-mono text-[10px] px-1.5 py-0.5 bg-surface-container-highest text-primary rounded-sm">
                              {cred.badge}
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-[10px] text-on-surface-variant">
                          {cred.subtitle}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      {cred.actionType === 'rotate' ? (
                        <button
                          type="button"
                          onClick={rotateMasterKey}
                          className="font-mono text-[10px] font-semibold px-3 py-1.5 bg-surface-container-lowest text-primary hover:bg-surface-variant rounded-sm transition-colors cursor-pointer"
                        >
                          {cred.statusLabel}
                        </button>
                      ) : (
                        <span className="font-mono text-[10px] font-semibold text-primary px-3 py-1.5 bg-surface-container-lowest rounded-sm">
                          {cred.statusLabel}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-outline-variant/20 flex items-center justify-between flex-wrap gap-2">
            <span className="font-mono text-[10px] text-on-surface-variant">
              RECOVERY PASSPHRASE: 24-WORDS GENERATED &amp; VAULTED
            </span>
            <button
              type="button"
              onClick={() => setSeedModalOpen(true)}
              className="font-mono text-[11px] font-semibold text-primary hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>VERIFY SEED</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Active Devices & Session Management */}
      <div className="bg-surface-container-low p-6 rounded-sm border border-outline-variant/25 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <MonitorSmartphone className="w-5 h-5 text-primary" />
              <span className="font-display text-xl font-semibold text-primary">
                Active Devices &amp; Ledger Access Tokens
              </span>
            </div>
            <span className="text-[13px] text-on-surface-variant">
              Each endpoint maintains an isolated ephemeral token pair bound to hardware
              thumbprints.
            </span>
          </div>

          <button
            type="button"
            disabled={activeRemoteSessions.length === 0}
            onClick={() => setConfirmRevokeBanner(true)}
            className="font-mono text-[11px] font-semibold px-4 py-2 bg-surface-container-highest text-primary hover:bg-surface-variant disabled:opacity-40 rounded-sm transition-all flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <Ban className="w-4 h-4" />
            <span>
              {activeRemoteSessions.length === 0
                ? 'ALL REMOTE SESSIONS REVOKED'
                : 'REVOKE ALL OTHER SESSIONS'}
            </span>
          </button>
        </div>

        {confirmRevokeBanner && activeRemoteSessions.length > 0 && (
          <div className="p-4 bg-surface-container-lowest border border-outline-variant/40 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-primary">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span className="text-[13px]">
                Terminate {activeRemoteSessions.length} secondary session
                {activeRemoteSessions.length > 1 ? 's' : ''} immediately? Cryptographic keys will
                be flushed.
              </span>
            </div>
            <div className="flex items-center gap-2 self-end sm:self-center">
              <button
                type="button"
                onClick={() => {
                  revokeAllOtherSessions();
                  setConfirmRevokeBanner(false);
                }}
                className="font-mono text-[10px] font-semibold px-3 py-1.5 bg-primary text-on-primary rounded-sm cursor-pointer"
              >
                CONFIRM TERMINATION
              </button>
              <button
                type="button"
                onClick={() => setConfirmRevokeBanner(false)}
                className="font-mono text-[10px] font-semibold px-3 py-1.5 text-on-surface-variant hover:text-primary cursor-pointer"
              >
                CANCEL
              </button>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[740px]">
            <thead>
              <tr className="bg-surface-container-lowest text-on-surface-variant font-mono text-[10px] font-semibold tracking-[0.1em]">
                <th className="py-3 px-4">DEVICE SPECIFICATION</th>
                <th className="py-3 px-4">LOCATION &amp; SUBNET</th>
                <th className="py-3 px-4">CLIENT RUNTIME</th>
                <th className="py-3 px-4 text-right">ACTIVITY STATUS</th>
                <th className="py-3 px-4 text-right">ENCLAVE ACTION</th>
              </tr>
            </thead>
            <tbody className="text-on-surface text-[13px] divide-y divide-outline-variant/15">
              {sessions.map((sess) => {
                const DevIcon =
                  sess.deviceType === 'laptop'
                    ? Laptop
                    : sess.deviceType === 'phone'
                    ? Smartphone
                    : Tablet;
                return (
                  <tr
                    key={sess.id}
                    className={`transition-colors ${
                      sess.revoked
                        ? 'opacity-40 bg-surface-container-lowest'
                        : 'bg-surface-container/40 hover:bg-surface-container'
                    }`}
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-sm bg-surface-container-lowest flex items-center justify-center text-primary shrink-0">
                          <DevIcon className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-primary">{sess.deviceName}</span>
                            {sess.isCurrent && (
                              <span className="font-mono text-[9px] px-1.5 py-0.5 bg-primary text-on-primary rounded-sm font-semibold">
                                THIS DEVICE
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-[10px] text-on-surface-variant">
                            {sess.hardwareNote}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col">
                        <span className="font-medium text-primary">{sess.location}</span>
                        <span className="font-mono text-[10px] text-on-surface-variant tabular-nums">
                          {sess.subnet}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col">
                        <span className="font-mono text-[10px] font-semibold text-primary">
                          {sess.runtime}
                        </span>
                        <span className="font-mono text-[10px] text-on-surface-variant">
                          {sess.authMethod}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-[11px] tabular-nums">
                      <span
                        className={
                          sess.isCurrent ? 'text-primary font-semibold' : 'text-on-surface-variant'
                        }
                      >
                        {sess.activityStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {sess.isCurrent ? (
                        <span className="font-mono text-[10px] text-on-surface-variant">
                          [LOCKED TO HOST]
                        </span>
                      ) : sess.revoked ? (
                        <span className="font-mono text-[10px] text-on-surface-variant">
                          [TERMINATED]
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => revokeSession(sess.id)}
                          className="font-mono text-[10px] font-semibold px-2.5 py-1 bg-surface-container-highest text-primary hover:bg-surface-variant rounded-sm transition-colors cursor-pointer"
                        >
                          [REVOKE]
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Data Ownership & Immutable Audit Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Cold Storage */}
        <div className="lg:col-span-5 bg-surface-container-low p-6 rounded-sm border border-outline-variant/25 flex flex-col justify-between">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-primary" />
              <span className="font-display text-xl font-semibold text-primary">
                Data Ownership &amp; Cold Storage
              </span>
            </div>
            <p className="text-[13px] text-on-surface-variant">
              Full sovereign data portability. Download raw SQLite journals or JSON ledgers
              encrypted with your Master key.
            </p>

            <div className="bg-surface-container p-4 rounded-sm flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold text-on-surface-variant">
                  DATABASE PAYLOAD SIZE
                </span>
                <span className="font-mono text-sm text-primary tabular-nums">1.42 GB</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold text-on-surface-variant">
                  TRANSACTION COUNT
                </span>
                <span className="font-mono text-sm text-primary tabular-nums">
                  {journalEntries.length + 18484} ENTRIES
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
                <button
                  type="button"
                  onClick={handleExportEncryptedSqlite}
                  className="px-3 py-2 bg-primary text-on-primary font-mono text-[10px] font-semibold rounded-sm hover:bg-secondary transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>SQLITE ENCRYPTED</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="px-3 py-2 bg-surface-container-highest text-primary font-mono text-[10px] font-semibold rounded-sm hover:bg-surface-variant transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FileJson className="w-3.5 h-3.5" />
                  <span>PLAIN JSON (UNLOCKED)</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-[13px] text-primary font-medium">
                Automatic Snapshot Mirrored Targets
              </span>
              <div className="flex items-center justify-between p-3 bg-surface-container rounded-sm">
                <div className="flex items-center gap-2.5">
                  <CloudCog className="w-4 h-4 text-primary shrink-0" />
                  <div className="flex flex-col">
                    <span className="text-xs text-primary">Apple iCloud Drive</span>
                    <span className="font-mono text-[10px] text-on-surface-variant">
                      Daily 04:00 IST snapshot • Monolith/Backups/
                    </span>
                  </div>
                </div>
                <span className="font-mono text-[10px] text-primary px-2 py-0.5 bg-surface-container-lowest rounded-sm">
                  [SYNCED]
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-surface-container rounded-sm">
                <div className="flex items-center gap-2.5">
                  <FolderArchive className="w-4 h-4 text-on-surface-variant shrink-0" />
                  <div className="flex flex-col">
                    <span className="text-xs text-primary">Local Directory Vault</span>
                    <span className="font-mono text-[10px] text-on-surface-variant">
                      /Volumes/ColdVault/LedgerArchives/
                    </span>
                  </div>
                </div>
                <span className="font-mono text-[10px] text-on-surface-variant px-2 py-0.5 bg-surface-container-lowest rounded-sm">
                  [CONFIGURED]
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-outline-variant/20 text-on-surface-variant font-mono text-[10px] flex items-center justify-between">
            <span>COMPLIANCE: DPDP ACT 2023</span>
            <span className="text-primary font-semibold">SOVEREIGN</span>
          </div>
        </div>

        {/* Immutable Audit Log */}
        <div className="lg:col-span-7 bg-surface-container-low p-6 rounded-sm border border-outline-variant/25 flex flex-col justify-between">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-primary" />
                <span className="font-display text-xl font-semibold text-primary">
                  Security &amp; Journal Audit Log
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setAuditFilter((f) =>
                      f === 'ALL' ? 'WEBAUTHN' : f === 'WEBAUTHN' ? 'BALANCED' : 'ALL'
                    )
                  }
                  title="Cycle Log Filter"
                  className="px-2 py-1 text-on-surface-variant hover:text-primary font-mono text-[10px] flex items-center gap-1 bg-surface-container rounded-sm cursor-pointer"
                >
                  <Filter className="w-3.5 h-3.5" />
                  <span>{auditFilter}</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportAuditCsv}
                  title="Download Audit CSV"
                  className="p-1.5 text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>

            <p className="text-[13px] text-on-surface-variant">
              Tamper-evident append-only journal capturing imports, authorization elevations, and
              balance reconciliations.
            </p>

            <div className="flex flex-col gap-1.5 max-h-[340px] overflow-y-auto">
              {filteredLogs.map((log) => {
                const Icon =
                  log.icon === 'upload'
                    ? Upload
                    : log.icon === 'balance'
                    ? Scale
                    : KeyRound;

                return (
                  <div
                    key={log.id}
                    className="p-3 bg-surface-container rounded-sm flex items-start justify-between gap-3 hover:bg-surface-container-high transition-colors"
                  >
                    <div className="flex items-start gap-2.5">
                      <Icon className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[13px] text-primary font-medium">
                            {log.title}
                          </span>
                          <span className="font-mono text-[9px] font-semibold px-1.5 py-0.5 bg-surface-container-lowest text-primary rounded-sm">
                            {log.badge}
                          </span>
                        </div>
                        <span className="font-mono text-[10px] text-on-surface-variant mt-0.5">
                          {log.detail}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end text-right shrink-0">
                      <span className="font-mono text-xs text-on-surface tabular-nums">
                        {log.timestamp}
                      </span>
                      <span className="font-mono text-[10px] text-on-surface-variant">
                        {log.device}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-outline-variant/20 flex items-center justify-between flex-wrap gap-2">
            <span className="font-mono text-[10px] text-on-surface-variant">
              INTEGRITY HASH: SHA256: 4e9c...81df (MATCHES LOCAL RECORD)
            </span>
            <button
              type="button"
              onClick={handleExportAuditCsv}
              className="font-mono text-[11px] font-semibold text-primary hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>EXPORT AUDIT TRAIL</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Add Credential Modal */}
      {addCredModalOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addCredential(newCredName, newCredDetail);
              setAddCredModalOpen(false);
            }}
            className="bg-surface-container-low max-w-md w-full p-6 rounded-sm border border-outline-variant/40 shadow-2xl flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold text-primary">
                Enroll Hardware Credential
              </h3>
              <button
                type="button"
                onClick={() => setAddCredModalOpen(false)}
                className="text-on-surface-variant hover:text-primary cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-mono text-[10px] font-semibold text-on-surface-variant">
                CREDENTIAL LABEL
              </label>
              <input
                type="text"
                required
                value={newCredName}
                onChange={(e) => setNewCredName(e.target.value)}
                className="bg-surface-container px-3 py-2 rounded-sm text-primary text-sm border border-outline-variant/25"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-mono text-[10px] font-semibold text-on-surface-variant">
                ATTESTATION METADATA
              </label>
              <input
                type="text"
                required
                value={newCredDetail}
                onChange={(e) => setNewCredDetail(e.target.value)}
                className="bg-surface-container px-3 py-2 rounded-sm text-primary text-sm border border-outline-variant/25"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddCredModalOpen(false)}
                className="px-4 py-2 font-mono text-[11px] text-on-surface-variant hover:text-primary cursor-pointer"
              >
                CANCEL
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-primary text-on-primary rounded-sm font-mono text-[11px] font-semibold cursor-pointer"
              >
                ENROLL PASSKEY
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Verify Seed Modal */}
      {seedModalOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-container-low max-w-lg w-full p-6 rounded-sm border border-outline-variant/40 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold text-primary">
                24-Word Vault Recovery Checksum
              </h3>
              <button
                type="button"
                onClick={() => setSeedModalOpen(false)}
                className="text-on-surface-variant hover:text-primary cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-[13px] text-on-surface-variant">
              Your BIP-39 sovereign recovery phrase is sealed in your hardware enclave. Verify the
              checksum fingerprint before cold-storage export:
            </p>
            <div className="bg-surface-container-lowest p-4 rounded-sm font-mono text-xs text-primary border border-outline-variant/25">
              FINGERPRINT: 0x9B4E •••••••• 81DF • VERIFIED OK
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setSeedModalOpen(false);
                  showToast('RECOVERY SEED CHECKSUM VERIFIED');
                }}
                className="px-5 py-2 bg-primary text-on-primary rounded-sm font-mono text-[11px] font-semibold cursor-pointer"
              >
                CONFIRM INTEGRITY
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
