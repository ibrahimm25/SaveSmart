import { useEffect, useState } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { MainTabParamList } from '../types/navigation';
import type { Budget } from '../types';
import { getPriceReports } from '../services/mockData';
import { loadBudget, saveBudget } from '../services/storage';
import { Button, Card, ErrorState, Field, LoadingState, Page, SectionHeading, theme } from '../components/Ui';

type Props = BottomTabScreenProps<MainTabParamList, 'Savings'>;

export function SavingsScreen({ navigation }: Props) {
  const { width } = useWindowDimensions();
  const wide = width >= 760;
  const reportCount = getPriceReports().length;
  const points = reportCount * 10;
  const [budget, setBudget] = useState<Budget | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadBudget()
      .then(setBudget)
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'Could not load your budget.'));
  }, []);

  const updateBudget = (key: keyof Budget, value: string) => {
    if (!budget) return;
    setBudget({ ...budget, [key]: Number(value) });
    setSaved(false);
  };

  const persistBudget = async () => {
    if (!budget) return;
    if (
      !Number.isFinite(budget.weeklyGroceries) ||
      !Number.isFinite(budget.weeklyGas) ||
      budget.weeklyGroceries <= 0 ||
      budget.weeklyGas <= 0
    ) {
      setError('Enter a weekly budget greater than zero for groceries and gas.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await saveBudget(budget);
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save your budget.');
    } finally {
      setSaving(false);
    }
  };

  if (error && !budget) return <Page title="Savings dashboard"><ErrorState message={error} /></Page>;
  if (!budget) return <Page title="Savings dashboard"><LoadingState message="Loading your budget…" /></Page>;

  return (
    <Page
      eyebrow="Your progress"
      title="Savings dashboard"
      subtitle="Small wins add up. Here’s your demo snapshot for this month."
      action={<Button label={saving ? 'Saving…' : saved ? 'Budget saved ✓' : 'Save budget'} onPress={persistBudget} disabled={saving} />}
    >
      {error ? <ErrorState message={error} /> : null}
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 14 }}>
        <Card style={{ flex: 1, backgroundColor: theme.ink, borderColor: theme.ink }}>
          <Text style={{ color: '#A8D9B6', fontSize: 12, fontWeight: '700', textTransform: 'uppercase' }}>Estimated saved this month</Text>
          <Text style={{ color: theme.white, fontSize: 38, fontWeight: '800', marginTop: 8 }}>$42.80</Text>
          <Text style={{ color: '#D5E4DB', fontSize: 13, marginTop: 4 }}>Compared with average nearby prices</Text>
        </Card>
        <Card style={{ flex: 1, justifyContent: 'center' }}>
          <Text style={{ color: theme.muted, fontSize: 13 }}>Community points</Text>
          <Text style={{ color: theme.ink, fontSize: 33, fontWeight: '800', marginTop: 5 }}>{points}</Text>
          <Text style={{ color: theme.green, fontWeight: '700', marginTop: 3 }}>✦ Helpful neighbor</Text>
        </Card>
      </View>

      <View>
        <SectionHeading title="Weekly budget" />
        <Card style={{ gap: 18 }}>
          <View style={{ flexDirection: wide ? 'row' : 'column', gap: 18 }}>
            <View style={{ flex: 1, gap: 16 }}>
              <BudgetBar label="Groceries" spent={54} budget={budget.weeklyGroceries} color={theme.green} />
              <BudgetBar label="Gas" spent={36} budget={budget.weeklyGas} color="#D79B42" />
            </View>
            <View style={{ flex: 1, gap: 12 }}>
              <Field label="Weekly groceries budget ($)" value={String(budget.weeklyGroceries)} onChangeText={(value) => updateBudget('weeklyGroceries', value)} keyboardType="decimal-pad" />
              <Field label="Weekly gas budget ($)" value={String(budget.weeklyGas)} onChangeText={(value) => updateBudget('weeklyGas', value)} keyboardType="decimal-pad" />
            </View>
          </View>
          <Text style={{ color: theme.muted, fontSize: 12 }}>Demo spending totals · your budget amounts are saved on this device.</Text>
        </Card>
      </View>

      <View>
        <SectionHeading title="Your badges" />
        <View style={{ flexDirection: wide ? 'row' : 'column', gap: 12 }}>
          <BadgeCard icon="✦" title="Helpful neighbor" caption={`${reportCount} community price reports`} />
          <BadgeCard icon="◎" title="Deal finder" caption="You’re keeping an eye on local prices" />
          <BadgeCard icon="↗" title="Savings streak" caption="Every comparison is a smarter choice" />
        </View>
      </View>

      <Card style={{ flexDirection: wide ? 'row' : 'column', alignItems: wide ? 'center' : 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: theme.ink, fontWeight: '700', fontSize: 16 }}>Help someone save today</Text>
          <Text style={{ color: theme.muted, marginTop: 4 }}>Approved price reports earn 10 points.</Text>
        </View>
        <Button label="Share a price" onPress={() => navigation.navigate('Home')} />
      </Card>
    </Page>
  );
}

function BudgetBar({ label, spent, budget, color }: { label: string; spent: number; budget: number; color: string }) {
  const percent = Math.min(100, (spent / budget) * 100);
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ color: theme.ink, fontWeight: '700' }}>{label}</Text>
        <Text style={{ color: theme.muted, fontSize: 13 }}>${spent} of ${budget}</Text>
      </View>
      <View style={{ height: 9, backgroundColor: '#EEF1ED', borderRadius: 9, overflow: 'hidden' }}>
        <View style={{ width: `${percent}%`, height: '100%', backgroundColor: color, borderRadius: 9 }} />
      </View>
    </View>
  );
}

function BadgeCard({ icon, title, caption }: { icon: string; title: string; caption: string }) {
  return (
    <Card style={{ flex: 1, minHeight: 125 }}>
      <Text style={{ color: theme.green, fontSize: 22 }}>{icon}</Text>
      <Text style={{ color: theme.ink, fontWeight: '700', marginTop: 9 }}>{title}</Text>
      <Text style={{ color: theme.muted, fontSize: 12, lineHeight: 18, marginTop: 4 }}>{caption}</Text>
    </Card>
  );
}
