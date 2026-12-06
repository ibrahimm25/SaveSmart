import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { MainTabParamList } from '../types/navigation';
import type { UserSettings } from '../types';
import { loadSettings, saveSettings } from '../services/storage';
import { isValidClockTime } from '../utils/alertRules';
import { Button, Card, ErrorState, Field, LoadingState, Page, theme } from '../components/Ui';

type Props = BottomTabScreenProps<MainTabParamList, 'Settings'>;

export function SettingsScreen(_props: Props) {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadSettings()
      .then(setSettings)
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'Could not load settings.'));
  }, []);

  const update = (key: keyof UserSettings, value: string) => {
    if (!settings) return;
    setSettings({ ...settings, [key]: key === 'quietHoursStart' || key === 'quietHoursEnd' ? value : Number(value) });
    setSaved(false);
  };

  const save = async () => {
    if (!settings) return;
    if (
      settings.radiusMiles <= 0 ||
      settings.mpg <= 0 ||
      settings.maxAlertsPerDay < 1 ||
      settings.maxAlertsPerDay > 3 ||
      !Number.isFinite(settings.radiusMiles) ||
      !Number.isFinite(settings.mpg) ||
      !Number.isFinite(settings.maxAlertsPerDay) ||
      !isValidClockTime(settings.quietHoursStart) ||
      !isValidClockTime(settings.quietHoursEnd)
    ) {
      setError('Enter positive radius and MPG values, one to three daily alerts, and quiet hours in 24-hour HH:MM format.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await saveSettings(settings);
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save your settings.');
    } finally {
      setSaving(false);
    }
  };

  if (error && !settings) return <Page title="Settings"><ErrorState message={error} /></Page>;
  if (!settings) return <Page title="Settings"><LoadingState message="Loading your preferences…" /></Page>;

  return (
    <Page
      eyebrow="Make it yours"
      title="Settings"
      subtitle="Tune your search area, driving costs, and alert preferences."
    >
      {error ? <ErrorState message={error} /> : null}
      <Card style={{ maxWidth: 700, width: '100%', gap: 18 }}>
        <Field label="Search radius (miles)" value={String(settings.radiusMiles)} onChangeText={(value) => update('radiusMiles', value)} keyboardType="decimal-pad" />
        <Field label="Vehicle fuel economy (MPG)" value={String(settings.mpg)} onChangeText={(value) => update('mpg', value)} keyboardType="decimal-pad" />
        <Field label="Maximum alerts per day" value={String(settings.maxAlertsPerDay)} onChangeText={(value) => update('maxAlertsPerDay', value)} keyboardType="numeric" />
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Field label="Quiet hours start" value={settings.quietHoursStart} onChangeText={(value) => update('quietHoursStart', value)} placeholder="22:00" />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Quiet hours end" value={settings.quietHoursEnd} onChangeText={(value) => update('quietHoursEnd', value)} placeholder="07:00" />
          </View>
        </View>
        <Button label={saving ? 'Saving…' : saved ? 'Saved ✓' : 'Save preferences'} onPress={save} disabled={saving} />
        <Text style={{ color: theme.muted, fontSize: 12, lineHeight: 18 }}>
          Preferences are stored on this device. Your MPG is used to estimate the driving portion of true cost.
        </Text>
      </Card>
    </Page>
  );
}
