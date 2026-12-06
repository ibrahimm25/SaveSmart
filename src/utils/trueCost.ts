export interface TrueCostInput {
  itemPrice: number;
  roundTripMiles: number;
  gasPricePerGallon: number;
  vehicleMpg: number;
  quantity?: number;
}

export interface TrueCostBreakdown {
  itemCost: number;
  travelCost: number;
  totalCost: number;
}

export function calculateTrueCost({
  itemPrice,
  roundTripMiles,
  gasPricePerGallon,
  vehicleMpg,
  quantity = 1,
}: TrueCostInput): TrueCostBreakdown {
  if (
    !Number.isFinite(itemPrice) ||
    !Number.isFinite(roundTripMiles) ||
    !Number.isFinite(gasPricePerGallon) ||
    !Number.isFinite(vehicleMpg) ||
    !Number.isFinite(quantity) ||
    itemPrice < 0 ||
    roundTripMiles < 0 ||
    gasPricePerGallon < 0 ||
    vehicleMpg <= 0 ||
    quantity < 0
  ) {
    throw new RangeError('True cost inputs must be finite and within valid ranges.');
  }

  const itemCost = itemPrice * quantity;
  // The trip's fuel cost is round-trip distance multiplied by gas price per mile.
  const travelCost = roundTripMiles * (gasPricePerGallon / vehicleMpg);
  return {
    itemCost,
    travelCost,
    totalCost: itemCost + travelCost,
  };
}
