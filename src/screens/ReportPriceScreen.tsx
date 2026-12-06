import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Item } from '../types';
import type { RootStackParamList } from '../types/navigation';
import { addPriceReport, getItems, getStores } from '../services/mockData';
import { Button, Card, ErrorState, Field, Page, SectionHeading, theme } from '../components/Ui';

type Props = NativeStackScreenProps<RootStackParamList, 'ReportPrice'>;

export function ReportPriceScreen({ navigation, route }: Props) {
  const initialItem = getItems().find((item) => item.id === route.params?.itemId) ?? getItems()[0];
  const [selectedItem, setSelectedItem] = useState<Item>(initialItem);
  const [selectedStoreId, setSelectedStoreId] = useState('');
  const [price, setPrice] = useState('');
  const [showItemPicker, setShowItemPicker] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const stores = useMemo(() => getStores().filter((store) => store.category === selectedItem.category), [selectedItem.category]);
  const selectedStore = stores.find((store) => store.id === selectedStoreId);

  const submit = () => {
    const amount = Number(price);
    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Enter a price greater than zero.');
      return;
    }
    if (!selectedStore) {
      setError('Choose the store where you saw this price.');
      return;
    }

    addPriceReport({
      id: `report-${Date.now()}`,
      itemId: selectedItem.id,
      storeId: selectedStore.id,
      price: amount,
      userId: 'demo-user-you',
      timestamp: new Date().toISOString(),
    });
    navigation.navigate('ItemDetail', { itemId: selectedItem.id });
  };

  return (
    <Page
      eyebrow="Community powered"
      title="Report a price"
      subtitle="Help your neighbors find a better deal. Prices are marked confirmed after a second recent report."
      action={<Button label="← Back" variant="quiet" onPress={() => navigation.goBack()} />}
    >
      {error ? <ErrorState message={error} /> : null}
      <Card style={{ gap: 18, maxWidth: 680, width: '100%', alignSelf: 'center' }}>
        <View>
          <SectionHeading title="What did you find?" />
          <Pressable onPress={() => setShowItemPicker(!showItemPicker)} style={{
            minHeight: 50,
            borderRadius: 12,
            borderColor: theme.line,
            borderWidth: 1,
            paddingHorizontal: 14,
            justifyContent: 'center',
          }}>
            <Text style={{ color: theme.ink, fontWeight: '600' }}>{selectedItem.name} · {selectedItem.unit}  ▾</Text>
          </Pressable>
          {showItemPicker ? (
            <View style={{ maxHeight: 250, marginTop: 8, borderWidth: 1, borderColor: theme.line, borderRadius: 12, overflow: 'hidden' }}>
              {getItems().map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    setSelectedItem(item);
                    setSelectedStoreId('');
                    setShowItemPicker(false);
                  }}
                  style={{ paddingHorizontal: 13, paddingVertical: 11, backgroundColor: item.id === selectedItem.id ? theme.mint : theme.white }}
                >
                  <Text style={{ color: theme.ink }}>{item.name} · {item.unit}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </View>

        <View>
          <SectionHeading title="Which store?" />
          <View style={{ gap: 8 }}>
            {stores.map((store) => {
              const active = selectedStoreId === store.id;
              return (
                <Pressable
                  key={store.id}
                  onPress={() => setSelectedStoreId(store.id)}
                  style={{
                    borderRadius: 12,
                    padding: 13,
                    borderWidth: 1,
                    borderColor: active ? theme.green : theme.line,
                    backgroundColor: active ? theme.mint : theme.white,
                  }}
                >
                  <Text style={{ color: theme.ink, fontWeight: '600' }}>{store.name}</Text>
                  <Text style={{ color: theme.muted, fontSize: 12, marginTop: 3 }}>{store.address}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Field label={`Price per ${selectedItem.unit}`} value={price} onChangeText={setPrice} placeholder="0.00" keyboardType="decimal-pad" />
        <Button label="Submit price report" onPress={submit} />
        <Text style={{ color: theme.muted, fontSize: 12, lineHeight: 18, textAlign: 'center' }}>
          Demo reports are saved for this session. Approved reports earn 10 points.
        </Text>
      </Card>
    </Page>
  );
}
