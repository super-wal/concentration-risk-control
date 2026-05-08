import { BrazilianState } from '../enums/brazilian-state.enum';

export enum BrazilianRegion {
  NORTH = 'Norte',
  NORTHEAST = 'Nordeste',
  CENTRAL_WEST = 'Centro-Oeste',
  SOUTHEAST = 'Sudeste',
  SOUTH = 'Sul',
}

export const STATE_REGION_MAP: Record<BrazilianState, BrazilianRegion> = {
  [BrazilianState.AC]: BrazilianRegion.NORTH,
  [BrazilianState.AP]: BrazilianRegion.NORTH,
  [BrazilianState.AM]: BrazilianRegion.NORTH,
  [BrazilianState.PA]: BrazilianRegion.NORTH,
  [BrazilianState.RO]: BrazilianRegion.NORTH,
  [BrazilianState.RR]: BrazilianRegion.NORTH,
  [BrazilianState.TO]: BrazilianRegion.NORTH,

  [BrazilianState.AL]: BrazilianRegion.NORTHEAST,
  [BrazilianState.BA]: BrazilianRegion.NORTHEAST,
  [BrazilianState.CE]: BrazilianRegion.NORTHEAST,
  [BrazilianState.MA]: BrazilianRegion.NORTHEAST,
  [BrazilianState.PB]: BrazilianRegion.NORTHEAST,
  [BrazilianState.PE]: BrazilianRegion.NORTHEAST,
  [BrazilianState.PI]: BrazilianRegion.NORTHEAST,
  [BrazilianState.RN]: BrazilianRegion.NORTHEAST,
  [BrazilianState.SE]: BrazilianRegion.NORTHEAST,

  [BrazilianState.DF]: BrazilianRegion.CENTRAL_WEST,
  [BrazilianState.GO]: BrazilianRegion.CENTRAL_WEST,
  [BrazilianState.MT]: BrazilianRegion.CENTRAL_WEST,
  [BrazilianState.MS]: BrazilianRegion.CENTRAL_WEST,

  [BrazilianState.ES]: BrazilianRegion.SOUTHEAST,
  [BrazilianState.MG]: BrazilianRegion.SOUTHEAST,
  [BrazilianState.RJ]: BrazilianRegion.SOUTHEAST,
  [BrazilianState.SP]: BrazilianRegion.SOUTHEAST,

  [BrazilianState.PR]: BrazilianRegion.SOUTH,
  [BrazilianState.RS]: BrazilianRegion.SOUTH,
  [BrazilianState.SC]: BrazilianRegion.SOUTH,
};
