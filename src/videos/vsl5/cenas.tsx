import {CENAS_1} from './cenas1';
import {CENAS_2} from './cenas2';
import type {CenaDef} from './linha';

// Timeline completa do plano.md: blocos 1–6 em cenas1.tsx, 6 (fim) a 14 em cenas2.tsx.
export const CENAS: CenaDef[] = [...CENAS_1, ...CENAS_2];
