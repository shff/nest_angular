export * from './lib/hlm';
export * from './lib/hlm-card';
export * from './lib/hlm-card-header';
export * from './lib/hlm-card-content';
export * from './lib/hlm-table';

import { HlmCard } from './lib/hlm-card';
import { HlmCardHeader } from './lib/hlm-card-header';
import { HlmCardContent } from './lib/hlm-card-content';
import { HlmTable, HlmThead, HlmTbody, HlmTr, HlmTh, HlmTd } from './lib/hlm-table';

export const HlmCardImports = [HlmCard, HlmCardHeader, HlmCardContent] as const;
export const HlmTableImports = [HlmTable, HlmThead, HlmTbody, HlmTr, HlmTh, HlmTd] as const;
