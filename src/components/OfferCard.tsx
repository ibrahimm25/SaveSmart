import { Text, View } from 'react-native';
import type { StoreOffer } from '../services/offers';
import { formatDistance, formatLastReported, formatPrice } from '../services/offers';
import { Card, StatusBadge, theme, uiStyles } from './Ui';

export function OfferCard({
  offer,
  onPress,
  showItem = false,
}: {
  offer: StoreOffer;
  onPress: () => void;
  showItem?: boolean;
}) {
  return (
    <Card onPress={onPress}>
      <View style={uiStyles.spread}>
        <View style={{ flex: 1, gap: 5 }}>
          {showItem ? <Text style={{ color: theme.green, fontWeight: '700', fontSize: 12 }}>{offer.item.name}</Text> : null}
          <Text style={{ color: theme.ink, fontSize: 16, fontWeight: '700' }}>{offer.store.name}</Text>
          <Text style={{ color: theme.muted, fontSize: 13 }}>{formatDistance(offer.distanceMiles)} away · {offer.item.unit}</Text>
        </View>
        <Text style={{ color: theme.greenDark, fontSize: 22, fontWeight: '800' }}>{formatPrice(offer.price)}</Text>
      </View>
      <View style={[uiStyles.spread, { marginTop: 16, gap: 8, flexWrap: 'wrap' }]}>
        <StatusBadge status={offer.status} />
        <Text style={{ color: theme.muted, fontSize: 12 }}>
          {offer.confirmationCount} report{offer.confirmationCount === 1 ? '' : 's'} · {formatLastReported(offer.lastReportedAt)}
        </Text>
      </View>
      <Text style={{ color: theme.muted, fontSize: 12, marginTop: 12 }}>
        True cost est. <Text style={{ color: theme.ink, fontWeight: '700' }}>{formatPrice(offer.trueCost)}</Text> including the drive
      </Text>
    </Card>
  );
}
