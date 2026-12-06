import { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Category, UserSettings } from '../types';
import type { RootStackParamList } from '../types/navigation';
import { getItems } from '../services/mockData';
import { formatPrice, getOffersForItem, getItemsWithOffers, type StoreOffer } from '../services/offers';
import { loadSettings } from '../services/storage';
import { OfferCard } from '../components/OfferCard';
import { Button, Card, EmptyState, ErrorState, LoadingState, Page, theme } from '../components/Ui';

type Props = NativeStackScreenProps<RootStackParamList, 'SearchResults'>;
type SortBy = 'Price' | 'Distance' | 'True Cost';

const categories: Array<{ label: string; value?: Category }> = [
  { label: 'All' },
  { label: 'Gas', value: 'gas' },
  { label: 'Groceries', value: 'groceries' },
];

export function SearchResultsScreen({ navigation, route }: Props) {
  const { width } = useWindowDimensions();
  const wide = width >= 760;
  const [query, setQuery] = useState(route.params?.query ?? '');
  const [category, setCategory] = useState<Category | undefined>(route.params?.category);
  const [sortBy, setSortBy] = useState<SortBy>('Price');
  const [view, setView] = useState<'list' | 'map'>('list');
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSettings().then(setSettings).catch((cause: unknown) => {
      setError(cause instanceof Error ? cause.message : 'Could not load your settings.');
    });
  }, []);

  useEffect(() => {
    setQuery(route.params?.query ?? '');
    setCategory(route.params?.category);
  }, [route.params?.category, route.params?.query]);

  const offers = useMemo(() => {
    if (!settings) return [];
    const queryTerms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const items = getItemsWithOffers(category).filter((item) =>
      queryTerms.length === 0 || queryTerms.every((term) => item.name.toLowerCase().includes(term)),
    );
    const allOffers: StoreOffer[] = items.flatMap((item) => getOffersForItem(item.id, settings))
      .filter((offer) => offer.status !== 'outdated' && offer.distanceMiles <= settings.radiusMiles);
    return allOffers.sort((a, b) => {
      if (sortBy === 'Distance') return a.distanceMiles - b.distanceMiles;
      if (sortBy === 'True Cost') return a.trueCost - b.trueCost;
      return a.price - b.price;
    });
  }, [category, query, settings, sortBy]);

  if (error) return <Page title="Nearby prices"><ErrorState message={error} /></Page>;
  if (!settings) return <Page title="Nearby prices"><LoadingState message="Finding nearby prices…" /></Page>;

  return (
    <Page
      eyebrow="Austin, TX"
      title="Compare nearby prices"
      subtitle={`${offers.length} current listing${offers.length === 1 ? '' : 's'} from community reports.`}
      action={<Button label="＋ Report a price" onPress={() => navigation.navigate('ReportPrice', undefined)} />}
    >
      <View style={{ flexDirection: wide ? 'row' : 'column', justifyContent: 'space-between', gap: 12 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {categories.map((option) => (
            <FilterChip
              key={option.label}
              label={option.label}
              active={category === option.value}
              onPress={() => setCategory(option.value)}
            />
          ))}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {(['Price', 'Distance', 'True Cost'] as const).map((sort) => (
            <FilterChip key={sort} label={sort} active={sortBy === sort} onPress={() => setSortBy(sort)} />
          ))}
          <FilterChip label={view === 'list' ? 'Map view' : 'List view'} active={false} onPress={() => setView(view === 'list' ? 'map' : 'list')} />
        </View>
      </View>

      {offers.length === 0 ? (
        <EmptyState
          title={query ? `No results for “${query}”` : 'No nearby prices yet'}
          message="Try a different search, or share the first price in your area."
        />
      ) : view === 'list' ? (
        <View style={{ flexDirection: wide ? 'row' : 'column', flexWrap: 'wrap', gap: 12 }}>
          {offers.map((offer) => (
            <View key={`${offer.item.id}-${offer.store.id}`} style={{ flex: 1, minWidth: wide ? 330 : undefined }}>
              <OfferCard offer={offer} showItem onPress={() => navigation.navigate('ItemDetail', { itemId: offer.item.id })} />
            </View>
          ))}
        </View>
      ) : (
        <MapPreview offers={offers} onSelect={(offer) => navigation.navigate('ItemDetail', { itemId: offer.item.id })} />
      )}
    </Page>
  );
}

function FilterChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        borderRadius: 22,
        borderWidth: 1,
        borderColor: active ? theme.green : theme.line,
        backgroundColor: active ? theme.green : pressed ? theme.mint : theme.white,
        paddingHorizontal: 14,
        minHeight: 40,
        alignItems: 'center',
        justifyContent: 'center',
      })}
    >
      <Text style={{ color: active ? theme.white : theme.ink, fontWeight: '600', fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

function MapPreview({ offers, onSelect }: { offers: StoreOffer[]; onSelect: (offer: StoreOffer) => void }) {
  const { width } = useWindowDimensions();
  return (
    <Card style={{ padding: 12 }}>
      <View style={{
        minHeight: 340,
        backgroundColor: '#E8F0E7',
        borderRadius: 14,
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
      }}>
        <View style={{ position: 'absolute', width: '120%', height: 24, backgroundColor: '#FDFCF5', transform: [{ rotate: '-13deg' }] }} />
        <View style={{ position: 'absolute', width: 20, height: '130%', backgroundColor: '#FDFCF5', transform: [{ rotate: '24deg' }] }} />
        <View style={{ position: 'absolute', width: '120%', height: 8, backgroundColor: '#BDD7C4', transform: [{ rotate: '34deg' }] }} />
        <View style={{ width: width > 700 ? '70%' : '95%', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
          {offers.map((offer) => (
            <Pressable key={`${offer.item.id}-${offer.store.id}`} onPress={() => onSelect(offer)} style={{
              backgroundColor: theme.white,
              borderRadius: 14,
              paddingVertical: 10,
              paddingHorizontal: 12,
              borderWidth: 1,
              borderColor: '#D6E4D9',
            }}>
              <Text style={{ color: theme.greenDark, fontWeight: '800' }}>{formatPrice(offer.price)}</Text>
              <Text style={{ color: theme.ink, fontSize: 11, marginTop: 2 }}>{offer.store.name}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={{ position: 'absolute', bottom: 12, color: theme.muted, fontSize: 11 }}>Map preview · Austin, TX</Text>
      </View>
    </Card>
  );
}
