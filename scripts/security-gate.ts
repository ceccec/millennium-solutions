#!/usr/bin/env node
import { runGate } from './gate-fold.ts'
// Full header-only policy for hosts that set HTTP headers lives at src/0/csp.ts (CSP_FULL).
runGate('security-gate')
