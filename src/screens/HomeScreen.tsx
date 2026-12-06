import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { Pressable, Text, TextInput, View, useWindowDimensions } from 'react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { Category } from '../types';
import type { RootStackParamList } from '../types/navigation';
import { getItemsWithOffers } from '../services/offers';
import type { StoreOffer } from '../services/offers';
import { getOffersForItem } from '../services/offers';
import { loadSettings } from '../services/storage';
import { OfferCard } from '../components/OfferCard';
import { Button, Card, ErrorState, LoadingState, Page, SectionHeading, theme } from '../components/Ui';

type Props = { navigation: NativeStackNavigationProp<RootStackParamList, 'Main'> };

export function HomeScreen({ navigation }: Props) {
  const [query, setQuery] = useState('');
  const { width } = useWindowDimensions();
  const wide = width >= 760;
  const [deals, setDeals] = useState<StoreOffer[] | null>(null);
  const [dealError, setDealError] = useState<string | null>(null);

  useFocusEffect(useCallback(() => {
    let active = true;
    loadSettings().then((settings) => {
      if (!active) return;
      const offers = getItemsWithOffers()
        .flatMap((item) => getOffersForItem(item.id, settings))
        .filter((offer) => offer.status !== 'outdated' && offer.distanceMiles <= settings.radiusMiles);
      setDeals(offers.sort((a, b) => Number(b.status === 'confirmed') - Number(a.status === 'confirmed') || a.price - b.price).slice(0, 4));
      setDealError(null);
    }).catch((cause: unknown) => {
      if (active) setDealError(cause instanceof Error ? cause.message : 'Could not load nearby deals.');
    });
    return () => { active = false; };
  }, []));

  const search = (category?: Category) => {
    navigation.navigate('SearchResults', { query: query.trim(), category });
  };

  return (
    <Page
      eyebrow="SaveSmart · Austin, TX"
      title="Spend less on your everyday."
      subtitle="Community-confirmed prices, with the cost of getting there included."
    >
      <View style={[{ gap: 14 }, wide && { flexDirection: 'row', alignItems: 'stretch' }]}>
        <View style={{ flex: 1, gap: 14 }}>
          <View style={{
            minHeight: 62,
            backgroundColor: theme.white,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: theme.line,
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 16,
          }}>
            <Text style={{ fontSize: 21, color: theme.green, marginRight: 10 }}>⌕</Text>
            <TextInput
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={() => search()}
              placeholder="Search gas, eggs, milk, bread..."
              placeholderTextColor="#8B9990"
              returnKeyType="search"
              style={{ flex: 1, minHeight: 58, color: theme.ink, fontSize: 15, outlineStyle: 'none' } as object}
              accessibilityLabel="Search items"
            />
            <Button label="Search" onPress={() => search()} />
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {['Eggs', 'Milk', 'Bread', 'Regular gas'].map((term) => (
              <Pressable
                key={term}
                onPress={() => {
                  setQuery(term);
                  navigation.navigate('SearchResults', { query: term });
                }}
                style={({ pressed }) => ({
                  backgroundColor: pressed ? '#DDEBE0' : theme.white,
                  borderColor: theme.line,
                  borderWidth: 1,
                  borderRadius: 20,
                  paddingHorizontal: 13,
                  paddingVertical: 8,
                })}
              >
                <Text style={{ color: theme.ink, fontSize: 13, fontWeight: '600' }}>{term}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <Card style={{ flex: 0.8, minWidth: wide ? 250 : undefined, backgroundColor: theme.ink, borderColor: theme.ink, justifyContent: 'center' }}>
          <Text style={{ fontSize: 12, color: '#A8D9B6', fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 }}>Your neighborhood</Text>
          <Text style={{ color: theme.white, fontSize: 23, fontWeight: '800', marginTop: 8 }}>Austin, Texas</Text>
          <Text style={{ color: '#D5E4DB', fontSize: 13, marginTop: 5 }}>Prices from 4 nearby stores</Text>
          <View style={{ marginTop: 16, alignSelf: 'flex-start' }}>
            <Button label="Explore prices  →" variant="secondary" onPress={() => search()} />
          </View>
        </Card>
      </View>

      <View>
        <SectionHeading title="Browse essentials" />
        <View style={{ flexDirection: wide ? 'row' : 'column', gap: 14 }}>
          <CategoryCard
            icon="⛽"
            title="Gas"
            caption="Compare nearby fuel prices"
            color="#FFF2DE"
            onPress={() => search('gas')}
          />
          <CategoryCard
            icon="◉"
            title="Groceries"
            caption="50 everyday staples"
            color={theme.mint}
            onPress={() => search('groceries')}
          />
        </View>
      </View>

      <View>
        <SectionHeading
          title="Best deals near you"
          action={<Button label="See all" variant="quiet" onPress={() => search()} />}
        />
        {dealError ? <ErrorState message={dealError} /> : !deals ? <LoadingState message="Finding your best deals…" /> : deals.length ? (
          <View style={{ flexDirection: wide ? 'row' : 'column', flexWrap: 'wrap', gap: 12 }}>
            {deals.map((offer) => (
              <View key={`${offer.item.id}-${offer.store.id}`} style={{ flex: 1, minWidth: wide ? 260 : undefined }}>
                <OfferCard
                  offer={offer}
                  showItem
                  onPress={() => navigation.navigate('ItemDetail', { itemId: offer.item.id })}
                />
              </View>
            ))}
          </View>
        ) : (
          <Card><Text style={{ color: theme.muted }}>No current deals found. Check back soon.</Text></Card>
        )}
      </View>

      <Card style={{ flexDirection: wide ? 'row' : 'column', alignItems: wide ? 'center' : 'flex-start', justifyContent: 'space-between', gap: 14, backgroundColor: '#EFF5F0' }}>
        <View style={{ gap: 4, flex: 1 }}>
          <Text style={{ color: theme.ink, fontWeight: '700', fontSize: 16 }}>Help keep prices fresh</Text>
          <Text style={{ color: theme.muted, lineHeight: 20 }}>Share a price you saw and earn 10 points for an approved report.</Text>
        </View>
        <Button label="Report a price" onPress={() => navigation.navigate('ReportPrice', undefined)} />
      </Card>
    </Page>
  );
}

function CategoryCard({
  icon,
  title,
  caption,
  color,
  onPress,
}: {
  icon: string;
  title: string;
  caption: string;
  color: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: 112,
        borderRadius: 18,
        padding: 18,
        backgroundColor: pressed ? '#E4EEE5' : theme.white,
        borderColor: theme.line,
        borderWidth: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
      })}
    >
      <View style={{ width: 54, height: 54, borderRadius: 16, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 25 }}>{icon}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: theme.ink, fontSize: 17, fontWeight: '700' }}>{title}</Text>
        <Text style={{ color: theme.muted, marginTop: 4, fontSize: 13 }}>{caption}</Text>
      </View>
      <Text style={{ color: theme.green, fontSize: 20, fontWeight: '700' }}>→</Text>
    </Pressable>
  );
}
