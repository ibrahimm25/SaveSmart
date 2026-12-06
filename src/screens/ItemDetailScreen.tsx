import { useEffect, useMemo, useState } from 'react';
import { Linking, Text, View, useWindowDimensions } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Alert as PriceAlert, UserSettings } from '../types';
import type { RootStackParamList } from '../types/navigation';
import { getItems } from '../services/mockData';
import { formatDistance, formatLastReported, formatPrice, getOffersForItem } from '../services/offers';
import { checkPriceAlerts, requestPriceAlertPermission } from '../services/priceAlerts';
import { loadAlerts, loadSettings, saveAlerts } from '../services/storage';
import { Button, Card, ErrorState, Field, LoadingState, Page, SectionHeading, StatusBadge, theme } from '../components/Ui';

type Props = NativeStackScreenProps<RootStackParamList, 'ItemDetail'>;

export function ItemDetailScreen({ navigation, route }: Props) {
  const { width } = useWindowDimensions();
  const wide = width >= 760;
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [targetPrice, setTargetPrice] = useState('');
  const [alertRadius, setAlertRadius] = useState('');
  const [showAlertForm, setShowAlertForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const item = getItems().find((candidate) => candidate.id === route.params.itemId);

  useEffect(() => {
    loadSettings().then(setSettings).catch((cause: unknown) => {
      setError(cause instanceof Error ? cause.message : 'Could not load your settings.');
    });
    checkPriceAlerts().catch((cause: unknown) => {
      setError(cause instanceof Error ? cause.message : 'Could not check your price alerts.');
    });
  }, []);

  const offers = useMemo(
    () => settings && item ? getOffersForItem(item.id, settings) : [],
    [item, settings],
  );
  const bestOffer = offers.filter((offer) => offer.status === 'confirmed').sort((a, b) => a.price - b.price)[0] ?? offers[0];

  const createAlert = async () => {
    const target = Number(targetPrice);
    if (!Number.isFinite(target) || target <= 0) {
      setError('Enter a target price greater than zero.');
      return;
    }
    const radius = Number(alertRadius || settings?.radiusMiles);
    if (!Number.isFinite(radius) || radius <= 0) {
      setError('Enter an alert radius greater than zero.');
      return;
    }
    setBusy(true);
    setError(null);
    let next: PriceAlert;
    try {
      const currentAlerts = await loadAlerts();
      next = {
        id: `alert-${Date.now()}`,
        itemId: route.params.itemId,
        targetPrice: target,
        radiusMiles: radius,
        enabled: true,
      };
      await saveAlerts([next, ...currentAlerts.filter((alert) => alert.itemId !== next.itemId)]);
    } catch (cause) {
      setError(cause instanceof Error ? `Could not save your alert: ${cause.message}` : 'Could not save your alert.');
      setBusy(false);
      return;
    }

    setShowAlertForm(false);
    setTargetPrice('');
    setAlertRadius('');
    try {
      const permissionGranted = await requestPriceAlertPermission();
      if (permissionGranted) {
        await checkPriceAlerts();
        setNotice('Alert saved. We’ll notify you when a confirmed price meets your target.');
      } else {
        setNotice('Alert saved. Enable notifications in your browser or device to receive price updates.');
      }
    } catch (cause) {
      setError(cause instanceof Error ? `Alert saved, but notification setup failed: ${cause.message}` : 'Alert saved, but notification setup failed.');
    } finally {
      setBusy(false);
    }
  };

  const openDirections = async () => {
    if (!bestOffer) return;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${bestOffer.store.lat},${bestOffer.store.lng}`;
    try {
      await Linking.openURL(url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not open directions.');
    }
  };

  if (!item) {
    return <Page title="Item not found"><Text style={{ color: theme.muted }}>This item is not in the demo catalog.</Text></Page>;
  }
  if (error && !settings) return <Page title={item.name}><ErrorState message={error} /></Page>;
  if (!settings) return <Page title={item.name}><LoadingState message="Loading price details…" /></Page>;

  return (
    <Page
      eyebrow={item.category === 'gas' ? 'Gas' : 'Groceries'}
      title={item.name}
      subtitle={`Prices per ${item.unit} · Austin, TX`}
      action={<Button label="← Back" variant="quiet" onPress={() => navigation.goBack()} />}
    >
      {error ? <ErrorState message={error} /> : null}
      {notice ? <Text style={{ color: theme.greenDark, fontWeight: '600' }}>{notice}</Text> : null}
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 14 }}>
        <Card style={{ flex: 1.3, gap: 17 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.muted, fontSize: 13 }}>Lowest listed price</Text>
              <Text style={{ color: theme.ink, fontSize: 40, fontWeight: '800', marginTop: 5 }}>
                {bestOffer ? formatPrice(bestOffer.price) : '—'}
              </Text>
              <Text style={{ color: theme.muted, marginTop: 4 }}>{bestOffer?.store.name ?? 'No nearby reports yet'}</Text>
            </View>
            {bestOffer ? <StatusBadge status={bestOffer.status} /> : null}
          </View>
          <View style={{ flexDirection: wide ? 'row' : 'column', gap: 12 }}>
            <InfoTile label="Last confirmed" value={bestOffer ? formatLastReported(bestOffer.lastReportedAt).replace('Updated ', '') : 'No reports'} />
            <InfoTile label="Community reports" value={bestOffer ? `${bestOffer.confirmationCount}` : '0'} />
            <InfoTile label="Distance" value={bestOffer ? formatDistance(bestOffer.distanceMiles) : '—'} />
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
            <Button label="Get directions" onPress={openDirections} disabled={!bestOffer} />
            <Button label="Set price alert" variant="secondary" onPress={() => setShowAlertForm(!showAlertForm)} />
            <Button label="Report a price" variant="quiet" onPress={() => navigation.navigate('ReportPrice', { itemId: item.id })} />
          </View>
          {showAlertForm ? (
            <View style={{ flexDirection: wide ? 'row' : 'column', alignItems: wide ? 'flex-end' : 'stretch', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Field label={`Notify me below ($ / ${item.unit})`} value={targetPrice} onChangeText={setTargetPrice} placeholder="e.g. 2.99" keyboardType="decimal-pad" />
              </View>
              <View style={{ flex: 0.6 }}>
                <Field label="Radius (miles)" value={alertRadius || String(settings.radiusMiles)} onChangeText={setAlertRadius} placeholder="5" keyboardType="decimal-pad" />
              </View>
              <Button label={busy ? 'Saving…' : 'Save alert'} onPress={createAlert} disabled={busy} />
            </View>
          ) : null}
        </Card>
        <Card style={{ flex: 0.8, backgroundColor: theme.ink, borderColor: theme.ink, justifyContent: 'center' }}>
          <Text style={{ color: '#A8D9B6', fontSize: 12, fontWeight: '700', textTransform: 'uppercase' }}>True cost</Text>
          <Text style={{ color: theme.white, fontSize: 30, fontWeight: '800', marginTop: 8 }}>
            {bestOffer ? formatPrice(bestOffer.trueCost) : '—'}
          </Text>
          <Text style={{ color: '#D5E4DB', fontSize: 13, lineHeight: 20, marginTop: 7 }}>
            Includes an estimated round-trip drive using your vehicle MPG.
          </Text>
        </Card>
      </View>

      <View>
        <SectionHeading title="Nearby stores" />
        {offers.length ? (
          <View style={{ gap: 10 }}>
            {offers.sort((a, b) => a.price - b.price).map((offer) => (
              <Card key={offer.store.id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={{ color: theme.ink, fontWeight: '700' }}>{offer.store.name}</Text>
                  <Text style={{ color: theme.muted, fontSize: 13 }}>{offer.store.address} · {formatDistance(offer.distanceMiles)}</Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 6 }}>
                  <Text style={{ color: theme.greenDark, fontWeight: '800', fontSize: 19 }}>{formatPrice(offer.price)}</Text>
                  <StatusBadge status={offer.status} />
                </View>
              </Card>
            ))}
          </View>
        ) : <Text style={{ color: theme.muted }}>No prices reported for this item yet.</Text>}
      </View>
    </Page>
  );
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: theme.canvas, borderRadius: 12, padding: 12 }}>
      <Text style={{ color: theme.muted, fontSize: 11 }}>{label}</Text>
      <Text style={{ color: theme.ink, fontWeight: '700', marginTop: 4 }}>{value}</Text>
    </View>
  );
}
