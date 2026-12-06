import { useEffect, useState } from 'react';
import { Switch, Text, View } from 'react-native';
import type { Alert as PriceAlert, Item } from '../types';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { MainTabParamList } from '../types/navigation';
import { getItems } from '../services/mockData';
import { formatPrice } from '../services/offers';
import { loadAlerts, saveAlerts } from '../services/storage';
import { Button, Card, EmptyState, ErrorState, LoadingState, Page, theme } from '../components/Ui';

type Props = BottomTabScreenProps<MainTabParamList, 'Alerts'>;

export function AlertsScreen({ navigation }: Props) {
  const [alerts, setAlerts] = useState<PriceAlert[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const items = getItems();

  useEffect(() => {
    loadAlerts()
      .then(setAlerts)
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'Could not load your alerts.'));
  }, []);

  const toggleAlert = async (alertId: string, enabled: boolean) => {
    if (!alerts) return;
    const updated = alerts.map((alert) => alert.id === alertId ? { ...alert, enabled } : alert);
    try {
      await saveAlerts(updated);
      setAlerts(updated);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not update this alert.');
    }
  };

  const removeAlert = async (alertId: string) => {
    if (!alerts) return;
    const updated = alerts.filter((alert) => alert.id !== alertId);
    try {
      await saveAlerts(updated);
      setAlerts(updated);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not remove this alert.');
    }
  };

  if (error && alerts === null) return <Page title="Price alerts"><ErrorState message={error} /></Page>;
  if (!alerts) return <Page title="Price alerts"><LoadingState message="Loading your alerts…" /></Page>;

  return (
    <Page
      eyebrow="Stay in the know"
      title="Price alerts"
      subtitle="Get a heads-up when a confirmed local price reaches your target."
      action={<Button label="＋ New alert" onPress={() => navigation.navigate('Home')} />}
    >
      {error ? <ErrorState message={error} /> : null}
      {alerts.length === 0 ? (
        <EmptyState title="No alerts yet" message="Open an item and set a target price to start tracking it." />
      ) : (
        <View style={{ gap: 12 }}>
          {alerts.map((alert) => {
            const item = items.find((candidate) => candidate.id === alert.itemId);
            return (
              <AlertCard
                key={alert.id}
                alert={alert}
                item={item}
                onToggle={(enabled) => toggleAlert(alert.id, enabled)}
                onRemove={() => removeAlert(alert.id)}
              />
            );
          })}
        </View>
      )}
      <Card style={{ backgroundColor: '#EFF5F0' }}>
        <Text style={{ color: theme.ink, fontWeight: '700' }}>Notification settings</Text>
        <Text style={{ color: theme.muted, marginTop: 5, lineHeight: 20 }}>
          Alerts only use confirmed prices, respect your quiet hours, and are limited to your daily cap.
        </Text>
      </Card>
    </Page>
  );
}

function AlertCard({
  alert,
  item,
  onToggle,
  onRemove,
}: {
  alert: PriceAlert;
  item?: Item;
  onToggle: (enabled: boolean) => void;
  onRemove: () => void;
}) {
  return (
    <Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1, gap: 5 }}>
          <Text style={{ color: theme.ink, fontWeight: '700', fontSize: 16 }}>{item?.name ?? 'Unknown item'}</Text>
          <Text style={{ color: theme.muted, fontSize: 13 }}>
            Alert below {formatPrice(alert.targetPrice)} · within {alert.radiusMiles} miles
          </Text>
        </View>
        <Switch value={alert.enabled} onValueChange={onToggle} trackColor={{ true: theme.green }} />
      </View>
      <View style={{ alignSelf: 'flex-start', marginTop: 10 }}>
        <Button label="Remove alert" variant="quiet" onPress={onRemove} />
      </View>
    </Card>
  );
}
