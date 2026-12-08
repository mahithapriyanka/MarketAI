
import { useEffect, useState } from "react";
import {
  Settings as SettingsIcon,
  User,
  Bell,
  Sparkles,
  Palette,
  Save,
  RotateCcw,
  Check,
  ShieldCheck,
} from "lucide-react";

const STORAGE_KEY = "marketai_settings";

const defaultSettings = {
  name: "Admin",
  email: "",
  role: "Administrator",
  theme: "Dark",
  emailNotifications: true,
  campaignNotifications: true,
  leadNotifications: true,
  defaultPlatform: "Instagram",
  defaultTone: "Professional",
  defaultGoal: "Brand Awareness",
};

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#0B0D19] px-4 py-3 text-sm text-white outline-none transition focus:border-violet-500";

const selectClass =
  "w-full rounded-xl border border-white/10 bg-[#0B0D19] px-4 py-3 text-sm text-white outline-none focus:border-violet-500";

function notifyThemeChange() {
  window.dispatchEvent(new Event("marketai-theme-change"));
}

function Section({ icon: Icon, title, description, children }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-[#121629] p-5 md:p-6">
      <div className="mb-6 flex items-start gap-3">
        <div className="rounded-xl bg-violet-500/10 p-3 text-violet-400">
          <Icon size={20} />
        </div>
        <div>
          <h2 className="font-semibold text-white">{title}</h2>
          <p className="mt-1 text-sm text-slate-400">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function Field({ label, children }) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-slate-300">{label}</label>
      {children}
    </div>
  );
}

function Toggle({ label, description, value, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/5 py-4 last:border-0">
      <div>
        <p className="text-sm font-medium text-white">{label}</p>
        <p className="mt-1 text-xs text-slate-400">{description}</p>
      </div>
      <button
        type="button"
        onClick={() => onChange(!value)}
        aria-pressed={value}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          value ? "bg-violet-600" : "bg-slate-600"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
            value ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}

export default function Settings() {
  const [settings, setSettings] = useState(defaultSettings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (stored) {
        setSettings({ ...defaultSettings, ...stored });
      }
    } catch {
      setSettings(defaultSettings);
    }
  }, []);

  const update = (key, value) => {
    setSettings((prev) => {
      const updated = { ...prev, [key]: value };

      if (key === "theme") {
        try {
          const stored = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "{}"
          );
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ ...stored, theme: value })
          );
          notifyThemeChange();
        } catch {
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ ...updated })
          );
          notifyThemeChange();
        }
      }

      return updated;
    });

    setSaved(false);
  };

  const saveSettings = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    notifyThemeChange();
    setSaved(true);
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultSettings));
    notifyThemeChange();
    setSaved(true);
  };

  return (
    <main className="min-h-screen bg-[#0B0D19] px-4 py-8 text-white md:px-8">
      <div className="mx-auto max-w-5xl space-y-7">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-violet-400">
            <SettingsIcon size={16} />
            ACCOUNT & PREFERENCES
          </div>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="mt-2 text-sm text-slate-400">
            Manage your profile, notifications and AI preferences.
          </p>
        </div>

        <div className="grid gap-5">
          <Section
            icon={User}
            title="Profile Settings"
            description="Manage your basic profile information."
          >
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Display Name">
                <input
                  className={inputClass}
                  value={settings.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder="Enter your name"
                />
              </Field>

              <Field label="Email Address">
                <input
                  className={inputClass}
                  type="email"
                  value={settings.email}
                  onChange={(e) => update("email", e.target.value)}
                  placeholder="Enter your email"
                />
              </Field>

              <Field label="Role">
                <input
                  className={`${inputClass} opacity-70`}
                  value={settings.role}
                  readOnly
                />
              </Field>
            </div>
          </Section>

          <Section
            icon={Palette}
            title="Appearance"
            description="Choose your preferred workspace appearance."
          >
            <Field label="Workspace Theme">
              <select
                className={selectClass}
                value={settings.theme}
                onChange={(e) => update("theme", e.target.value)}
              >
                <option>Dark</option>
                <option>Light</option>
                <option>System Default</option>
              </select>
            </Field>

            <p className="mt-3 text-xs text-slate-500">
              Your theme preference is applied and saved automatically.
            </p>
          </Section>

          <Section
            icon={Bell}
            title="Notifications"
            description="Choose which notification preferences you want to keep enabled."
          >
            <Toggle
              label="Email Notifications"
              description="Preference for receiving email updates."
              value={settings.emailNotifications}
              onChange={(v) => update("emailNotifications", v)}
            />

            <Toggle
              label="Campaign Updates"
              description="Stay informed about campaign activity."
              value={settings.campaignNotifications}
              onChange={(v) => update("campaignNotifications", v)}
            />

            <Toggle
              label="Lead Updates"
              description="Keep lead-related notifications enabled."
              value={settings.leadNotifications}
              onChange={(v) => update("leadNotifications", v)}
            />

            <p className="mt-3 text-xs text-slate-500">
              These preferences are stored locally. They do not send emails or
              push notifications yet.
            </p>
          </Section>

          <Section
            icon={Sparkles}
            title="AI Preferences"
            description="Set your preferred defaults for generated marketing content."
          >
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Default Platform">
                <select
                  className={selectClass}
                  value={settings.defaultPlatform}
                  onChange={(e) => update("defaultPlatform", e.target.value)}
                >
                  {["Instagram", "YouTube", "LinkedIn", "Facebook", "Email", "Website"].map(
                    (item) => (
                      <option key={item}>{item}</option>
                    )
                  )}
                </select>
              </Field>

              <Field label="Default Content Tone">
                <select
                  className={selectClass}
                  value={settings.defaultTone}
                  onChange={(e) => update("defaultTone", e.target.value)}
                >
                  {["Professional", "Friendly", "Creative", "Persuasive", "Casual"].map(
                    (item) => (
                      <option key={item}>{item}</option>
                    )
                  )}
                </select>
              </Field>

              <Field label="Default Campaign Goal">
                <select
                  className={selectClass}
                  value={settings.defaultGoal}
                  onChange={(e) => update("defaultGoal", e.target.value)}
                >
                  {["Brand Awareness", "Lead Generation", "Sales", "Engagement", "Website Traffic"].map(
                    (item) => (
                      <option key={item}>{item}</option>
                    )
                  )}
                </select>
              </Field>
            </div>
          </Section>

          <Section
            icon={ShieldCheck}
            title="Data & Privacy"
            description="Understand where your preferences are stored."
          >
            <div className="rounded-xl border border-white/5 bg-[#0B0D19] p-4">
              <p className="text-sm font-medium text-white">
                Local Settings Storage
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-400">
                Your settings are saved in this browser using local storage.
                They are not synced between different browsers or devices.
              </p>
            </div>

            <button
              type="button"
              onClick={resetSettings}
              className="mt-4 flex items-center gap-2 rounded-xl border border-red-500/20 px-4 py-3 text-sm text-red-400 transition hover:bg-red-500/10"
            >
              <RotateCcw size={16} />
              Reset Settings
            </button>
          </Section>
        </div>

        <div className="sticky bottom-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#171B30]/95 p-4 shadow-xl backdrop-blur">
          <p className="text-sm text-slate-400">
            {saved ? (
              <span className="flex items-center gap-2 text-emerald-400">
                <Check size={16} />
                Settings saved successfully
              </span>
            ) : (
              "Remember to save your changes."
            )}
          </p>

          <button
            type="button"
            onClick={saveSettings}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
          >
            <Save size={16} />
            Save Changes
          </button>
        </div>
      </div>
    </main>
  );
}
