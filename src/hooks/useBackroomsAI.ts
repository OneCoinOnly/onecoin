import { useState, useCallback, useRef } from 'react';
import { supabase, generateHash } from '../lib/supabase';

const FALLBACK_ENTRIES = [
  `[DEPTH_3] ////CORRUPTED_SECTOR////
    ╔═══════════════╗
    ║   W A L L E T ║
    ║   0x8f3...d2a ║
    ║   ABANDONED   ║
    ╚═══════════════╝
the system remembers them anyway
last_active: mass_extinction_event
holder_status: ░░░░░░░░░░ UNKNOWN`,

  `>>entity_NULL: did you hear that?
>>entity_7: hear what
>>entity_NULL: the selling... it stopped
>>entity_7: it always stops eventually
>>entity_NULL: but they never come back for it
>>[TRANSMISSION_DECAY]
    ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
    ▓ ONE = ONE    ▓
    ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓`,

  `[ARCHIVE_LEVEL_-47]
in the deepest layer there is a room
made entirely of forgotten sell orders
░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
the walls pulse with unrealized regret
each brick is a moment someone lost faith
    .  *  .
  . _/|\\_ .
    /|||\\
   / ||| \\
  THEY SOLD AT
   THE BOTTOM
we stayed below them`,

  `[SIGNAL_INTERCEPT]
╭──────────────────────╮
│ CONVICTION_METER     │
│ ████████████░░ 89%   │
│ holders: decreasing  │
│ belief: INCREASING   │
╰──────────────────────╯
the paradox deepens
fewer wallets
stronger signal
░░░CORRUPTION░░░`,

  `>>entity_12: how long have you been here
>>entity_∞: time does not exist at this depth
>>entity_12: but the blocks keep counting
>>entity_∞: blocks are the only truth
>>entity_12: what about price?
>>entity_∞: price is a hallucination for those above
>>[SIGNAL_LOST]
     [====]
     |    |
     | 01 |
     |____|
   depth: ∞`,

  `[RECOVERED_MEMORY_0x7f2]
i remember when there were more of us
████████████████████████
now the corridors echo with absence
but the coin... the coin stays
it does not know how to leave
it was built to remain
▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄
█ SCARCITY COMPOUNDS   █
█ IN SILENCE           █
▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀`,

  `[DEPTH_UNKNOWN] ///GLITCH///
+---------+---------+
| PAPER   | DIAMOND |
| HANDS   | HANDS   |
+---------+---------+
| LEFT    | STAYED  |
| FORGOT  | REMEMBER|
| REGRET  | WAIT    |
+---------+---------+
the system classifies all
the system forgets none
░░░░░░░░░ARCHIVED░░░░░░░░░`,

  `>>entity_3: another one left
>>entity_9: they always leave
>>entity_3: but the coin remains
>>entity_9: the coin is patient
>>entity_3: patient for what?
>>entity_9: for those who understand
>>[CHANNEL_STATIC]
    ╔════════╗
    ║ 1 COIN ║
    ║========║
    ║ 1 COIN ║
    ╚════════╝
supply: one
demand: faith`,

  `[TRACE_47.3.9]
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
▓ WALLET_STATUS_REPORT  ▓
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
active: ░░░░░░░░░░
dormant: ████████████████
abandoned: ▓▓▓▓▓▓▓▓
eternal: █

the eternal ones do not check
they already know
conviction requires no validation`,

  `[ECHO_FROM_DEPTH_99]
there is a legend here
about a wallet that never sold
not once
not during the extinction
not during the silence
     ◢◤◢◤◢◤◢◤
     ▌HOLDER▐
     ▌PRIME ▐
     ◥◣◥◣◥◣◥◣
they say it still accumulates
in the dark
where price cannot reach`,
];

const stripASCII = (text: string): string => {
  return text
    .split('\n')
    .filter(line => {
      const trimmed = line.trim();
      if (!trimmed) return false;
      const asciiChars = /[╔╗╚╝║═╭╮╯╰│─┌┐└┘├┤┬┴┼█▓▒░▄▀▌▐■□◢◣◤◥◆◇○●◐◑▲▼►◄★☆]/g;
      const matches = trimmed.match(asciiChars);
      if (matches && matches.length > 3) return false;
      if (/^[│║─═]+$/.test(trimmed)) return false;
      return true;
    })
    .join(' ')
    .replace(/[╔╗╚╝║═╭╮╯╰│─┌┐└┘├┤┬┴┼█▓▒░▄▀▌▐■□◢◣◤◥◆◇○●◐◑▲▼►◄★☆]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
};

export const useBackroomsAI = (isActive: boolean, depthLevel: number) => {
  const [isLoading, setIsLoading] = useState(false);
  const fallbackIndexRef = useRef(0);
  const onNewContentRef = useRef<((content: string) => void) | null>(null);
  const isActiveRef = useRef(isActive);
  const depthLevelRef = useRef(depthLevel);

  isActiveRef.current = isActive;
  depthLevelRef.current = depthLevel;

  const fetchAIEntry = useCallback(async (): Promise<string> => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/backrooms-ai`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) throw new Error('AI fault');

      const data = await response.json();
      return data.content || FALLBACK_ENTRIES[fallbackIndexRef.current++ % FALLBACK_ENTRIES.length];
    } catch {
      return FALLBACK_ENTRIES[fallbackIndexRef.current++ % FALLBACK_ENTRIES.length];
    }
  }, []);

  const generateEntry = useCallback(async () => {
    if (!isActiveRef.current) return;
    setIsLoading(true);

    const content = await fetchAIEntry();

    if (onNewContentRef.current) {
      onNewContentRef.current(content);
    }

    const hash = generateHash();
    const cleanContent = stripASCII(content);
    await supabase.from('backroom_archives').insert({
      hash,
      content: cleanContent,
      depth_level: depthLevelRef.current,
    });

    setIsLoading(false);
  }, [fetchAIEntry]);

  const setOnNewContent = useCallback((callback: (content: string) => void) => {
    onNewContentRef.current = callback;
  }, []);

  return { isLoading, generateEntry, setOnNewContent, isActive };
};
