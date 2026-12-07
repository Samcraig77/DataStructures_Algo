import { SystemDesignTopic } from '../../core/models/system-design.model';
import { SYSTEM_BUILDING_BLOCKS, SYSTEM_DESIGN_PART1, SystemBuildingBlock } from './system-design-part1.data';
import { SYSTEM_DESIGN_PART2 } from './system-design-part2.data';

export type { SystemBuildingBlock };
export { SYSTEM_BUILDING_BLOCKS };

export const SYSTEM_DESIGN_TOPICS: SystemDesignTopic[] = [
  ...SYSTEM_DESIGN_PART1,
  ...SYSTEM_DESIGN_PART2,
];
