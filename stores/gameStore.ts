import { defineStore } from 'pinia';

export interface Player {
  id: string;
  name: string;
  color: string;
  wins: number;
}

export interface QuestionItem {
  type: 'verdad' | 'reto';
  question: string;
}

export interface SpinHistoryItem {
  id: string;
  playerName: string;
  playerColor: string;
  timestamp: number;
}

// Curated luxury casino enamel palette — distinct jewel tones with crisp contrast for ivory text
export const WHEEL_PALETTE: string[] = [
  '#B81D2E', // Ruby Crimson
  '#0F766E', // Royal Emerald
  '#1D4E89', // Sapphire Blue
  '#C27803', // Burnished Amber
  '#8A223E', // Burgundy Wine
  '#2E7D32', // Forest Green
  '#D84315', // Burnt Coral
  '#0277BD', // Cerulean
  '#A65E0E', // Spiced Ochre
  '#6B7A1F', // Olive Gold
  '#AD1457', // Velvet Rose
  '#00838F', // Deep Cyan
  '#5D4037', // Warm Espresso
  '#B44327', // Terracotta
  '#388E3C', // Kelly Jade
  '#9E2A2B', // Garnett Red
];

const DEFAULT_PLAYERS = ['Ana', 'Carlos', 'Lucía', 'Mateo', 'Valeria', 'Diego'];

const DEFAULT_QUESTIONS: QuestionItem[] = [
  { type: 'verdad', question: '¿Cuál es la mentira más grande que has dicho para salir de un compromiso?' },
  { type: 'verdad', question: '¿A quién de este grupo llamarías primero si te quedaras varado a las 3 a. m.?' },
  { type: 'verdad', question: '¿Cuál fue tu primer crush famoso y todavía te parece atractivo/a?' },
  { type: 'verdad', question: '¿Qué es lo más impulsivo que has comprado sin decírselo a nadie?' },
  { type: 'verdad', question: '¿Cuál es el hábito raro que tienes cuando nadie te está mirando?' },
  { type: 'verdad', question: '¿Qué mensaje te arrepientes de haber enviado (o de no haber enviado)?' },
  { type: 'verdad', question: '¿Cuál es el secreto más divertido que guardas de tu adolescencia?' },
  { type: 'verdad', question: 'Si pudieras intercambiar vida con alguien de la mesa por un día, ¿con quién sería?' },
  { type: 'reto', question: 'Habla con acento extranjero (elegido por el grupo) durante las próximas 2 rondas.' },
  { type: 'reto', question: 'Muestra la última foto de tu galería y cuenta la historia detrás en 15 segundos.' },
  { type: 'reto', question: 'Imita durante 20 segundos a otro jugador sin decir su nombre hasta que adivinen.' },
  { type: 'reto', question: 'Canta el coro de tu canción favorita de karaoke con toda la actitud posible.' },
  { type: 'reto', question: 'Envía un emoji misterioso (👀) al tercer contacto de tu chat reciente.' },
  { type: 'reto', question: 'Haz 10 segundos de caminata de pasarela por la sala como si fueras celebridad.' },
  { type: 'reto', question: 'Di 3 cumplidos genuinos seguidos a la persona sentada a tu derecha.' },
  { type: 'reto', question: 'No puedes usar las palabras "sí" ni "no" durante los próximos 3 minutos.' },
];

const createId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const createStarterPlayers = (): Player[] =>
  DEFAULT_PLAYERS.map((name, idx) => ({
    id: createId() + `-${idx}`,
    name,
    color: WHEEL_PALETTE[idx % WHEEL_PALETTE.length],
    wins: 0,
  }));

const pickDistinctColor = (players: Player[], extraAvoid?: string): string => {
  const counts = new Map<string, number>();
  WHEEL_PALETTE.forEach(c => counts.set(c, 0));
  players.forEach(p => {
    if (counts.has(p.color)) {
      counts.set(p.color, (counts.get(p.color) ?? 0) + 1);
    }
  });

  const lastColor = players.length > 0 ? players[players.length - 1].color : undefined;
  const firstColor = players.length > 0 ? players[0].color : undefined;

  let minCount = Infinity;
  counts.forEach(count => {
    if (count < minCount) minCount = count;
  });

  const candidates = WHEEL_PALETTE.filter(
    c =>
      (counts.get(c) ?? 0) === minCount &&
      c !== lastColor &&
      c !== extraAvoid &&
      (players.length < 2 || c !== firstColor)
  );

  if (candidates.length > 0) {
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  const fallback = WHEEL_PALETTE.filter(c => c !== lastColor && c !== extraAvoid);
  return fallback[Math.floor(Math.random() * fallback.length)] ?? WHEEL_PALETTE[0];
};

export const useGameStore = defineStore('game', {
  state: () => ({
    players: [] as Player[],
    questions: [] as QuestionItem[],
    selectedPlayer: '' as string,
    selectedPlayerId: '' as string,
    generatedQuestions: [] as QuestionItem[],
    spinHistory: [] as SpinHistoryItem[],
    soundEnabled: true,
    removeWinnerAfterSpin: false,
    autoAddEnabled: true,
    // Ephemeral UI state for live wheel preview while typing
    previewPlayerName: '' as string,
    previewColor: WHEEL_PALETTE[0] as string,
    lastAddedId: '' as string,
    isLoaded: false,
  }),

  getters: {
    playerNames(state): string[] {
      return state.players.map(p => p.name);
    },
    selectedPlayerObject(state): Player | undefined {
      if (state.selectedPlayerId) {
        return state.players.find(p => p.id === state.selectedPlayerId);
      }
      return state.players.find(p => p.name === state.selectedPlayer);
    },
    wheelSegments(state): Array<{ id: string; name: string; color: string; isPreview?: boolean; wins?: number }> {
      const base = state.players.map(p => ({
        id: p.id,
        name: p.name,
        color: p.color,
        wins: p.wins,
        isPreview: false,
      }));
      const trimmed = state.previewPlayerName.trim();
      if (trimmed.length > 0) {
        const exists = base.some(p => p.name.toLowerCase() === trimmed.toLowerCase());
        if (!exists) {
          base.push({
            id: '__preview__',
            name: trimmed,
            color: state.previewColor,
            wins: 0,
            isPreview: true,
          });
        }
      }
      return base;
    },
  },

  actions: {
    refreshPreviewColor() {
      this.previewColor = pickDistinctColor(this.players, this.previewColor);
    },

    setPreviewPlayerName(name: string) {
      const wasEmpty = this.previewPlayerName.trim().length === 0;
      this.previewPlayerName = name;
      // Auto-assign a fresh distinct color the moment the user starts typing a new name
      if (wasEmpty && name.trim().length > 0) {
        this.previewColor = pickDistinctColor(this.players);
      }
    },

    cyclePreviewColor() {
      this.previewColor = pickDistinctColor(this.players, this.previewColor);
    },

    addPlayer(name: string, customColor?: string): Player | null {
      const cleanName = name.trim();
      if (!cleanName) return null;

      const duplicate = this.players.some(p => p.name.toLowerCase() === cleanName.toLowerCase());
      if (duplicate) return null;

      const color =
        customColor && WHEEL_PALETTE.includes(customColor)
          ? customColor
          : this.previewPlayerName.trim().toLowerCase() === cleanName.toLowerCase()
            ? this.previewColor
            : pickDistinctColor(this.players);

      const newPlayer: Player = {
        id: createId(),
        name: cleanName,
        color,
        wins: 0,
      };

      this.players.push(newPlayer);
      this.lastAddedId = newPlayer.id;
      this.previewPlayerName = '';
      this.previewColor = pickDistinctColor(this.players, color);
      this.saveToLocalStorage();
      return newPlayer;
    },

    addMultiplePlayers(rawInput: string): Player[] {
      const parts = rawInput
        .split(/[,;\n]+/)
        .map(s => s.trim())
        .filter(Boolean);
      const added: Player[] = [];
      for (const name of parts) {
        const p = this.addPlayer(name);
        if (p) added.push(p);
      }
      return added;
    },

    removePlayer(idOrName: string) {
      this.players = this.players.filter(p => p.id !== idOrName && p.name !== idOrName);
      this.previewColor = pickDistinctColor(this.players);
      this.saveToLocalStorage();
    },

    clearPlayers() {
      this.players = [];
      this.selectedPlayer = '';
      this.selectedPlayerId = '';
      this.previewColor = WHEEL_PALETTE[0];
      this.saveToLocalStorage();
    },

    restoreDefaultPlayers() {
      this.players = createStarterPlayers();
      this.previewColor = pickDistinctColor(this.players);
      this.saveToLocalStorage();
    },

    cyclePlayerColor(id: string) {
      const player = this.players.find(p => p.id === id);
      if (!player) return;
      const currentIdx = WHEEL_PALETTE.indexOf(player.color);
      const nextIdx = (currentIdx + 1) % WHEEL_PALETTE.length;
      player.color = WHEEL_PALETTE[nextIdx];
      this.saveToLocalStorage();
    },

    shuffleAllColors() {
      const shuffled = [...WHEEL_PALETTE].sort(() => Math.random() - 0.5);
      this.players.forEach((player, i) => {
        player.color = shuffled[i % shuffled.length];
      });
      this.previewColor = pickDistinctColor(this.players);
      this.saveToLocalStorage();
    },

    recordWinner(player: Player) {
      const target = this.players.find(p => p.id === player.id);
      if (target) {
        target.wins += 1;
      }
      this.selectedPlayer = player.name;
      this.selectedPlayerId = player.id;
      this.spinHistory.unshift({
        id: createId(),
        playerName: player.name,
        playerColor: player.color,
        timestamp: Date.now(),
      });
      if (this.spinHistory.length > 12) {
        this.spinHistory = this.spinHistory.slice(0, 12);
      }
      this.saveToLocalStorage();
    },

    clearHistory() {
      this.spinHistory = [];
      this.saveToLocalStorage();
    },

    toggleSound() {
      this.soundEnabled = !this.soundEnabled;
      this.saveToLocalStorage();
    },

    toggleRemoveWinner() {
      this.removeWinnerAfterSpin = !this.removeWinnerAfterSpin;
      this.saveToLocalStorage();
    },

    toggleAutoAdd() {
      this.autoAddEnabled = !this.autoAddEnabled;
      this.saveToLocalStorage();
    },

    addQuestion(type: string, question: string) {
      const cleanQ = question.trim();
      if (!cleanQ) return;
      const normalizedType: 'verdad' | 'reto' = type === 'reto' ? 'reto' : 'verdad';
      this.questions.unshift({ type: normalizedType, question: cleanQ });
      this.saveToLocalStorage();
    },

    removeQuestion(question: string) {
      this.questions = this.questions.filter(q => q.question !== question);
      this.saveToLocalStorage();
    },

    restoreDefaultQuestions() {
      this.questions = [...DEFAULT_QUESTIONS];
      this.saveToLocalStorage();
    },

    selectRandomPlayer() {
      if (this.players.length) {
        const randomIndex = Math.floor(Math.random() * this.players.length);
        this.recordWinner(this.players[randomIndex]);
      }
    },

    getRandomQuestion(type?: string): string {
      const pool = this.questions.length > 0 ? this.questions : DEFAULT_QUESTIONS;
      let filtered = pool;
      if (type) {
        filtered = pool.filter(q => q.type === type);
      }
      if (filtered.length > 0) {
        const randomIndex = Math.floor(Math.random() * filtered.length);
        return filtered[randomIndex].question;
      }
      return 'Cuenta tu mejor anécdota con este grupo.';
    },

    async fetchAndPreviewQuestions(userInput: string) {
      const questions = await useChatGPT(userInput);
      if (questions.length > 0) {
        this.generatedQuestions = questions;
      }
    },

    saveToLocalStorage() {
      if (typeof window === 'undefined') return;
      const payload = {
        players: this.players,
        questions: this.questions,
        selectedPlayer: this.selectedPlayer,
        selectedPlayerId: this.selectedPlayerId,
        generatedQuestions: this.generatedQuestions,
        spinHistory: this.spinHistory,
        soundEnabled: this.soundEnabled,
        removeWinnerAfterSpin: this.removeWinnerAfterSpin,
        autoAddEnabled: this.autoAddEnabled,
      };
      try {
        localStorage.setItem('gameStore', JSON.stringify(payload));
      } catch {
        // Ignore quota errors
      }
    },

    loadFromLocalStorage() {
      if (typeof window === 'undefined' || this.isLoaded) return;
      this.isLoaded = true;
      try {
        const savedState = localStorage.getItem('gameStore');
        if (!savedState) {
          this.players = createStarterPlayers();
          this.questions = [...DEFAULT_QUESTIONS];
          this.previewColor = pickDistinctColor(this.players);
          this.saveToLocalStorage();
          return;
        }

        const parsed = JSON.parse(savedState);

        // Backward-compatible migration if players were stored as string[]
        if (Array.isArray(parsed.players)) {
          this.players = parsed.players
            .map((entry: unknown, idx: number) => {
              if (typeof entry === 'string') {
                return {
                  id: createId() + `-${idx}`,
                  name: entry,
                  color: WHEEL_PALETTE[idx % WHEEL_PALETTE.length],
                  wins: 0,
                };
              }
              if (entry && typeof entry === 'object' && 'name' in entry) {
                const obj = entry as Partial<Player>;
                return {
                  id: obj.id || createId() + `-${idx}`,
                  name: String(obj.name),
                  color: obj.color || WHEEL_PALETTE[idx % WHEEL_PALETTE.length],
                  wins: typeof obj.wins === 'number' ? obj.wins : 0,
                };
              }
              return null;
            })
            .filter(Boolean) as Player[];
        }

        if (Array.isArray(parsed.questions) && parsed.questions.length > 0) {
          this.questions = parsed.questions.map((q: { type?: string; question: string }) => ({
            type: q.type === 'reto' ? 'reto' : 'verdad',
            question: String(q.question),
          }));
        } else {
          this.questions = [...DEFAULT_QUESTIONS];
        }

        this.selectedPlayer = parsed.selectedPlayer || '';
        this.selectedPlayerId = parsed.selectedPlayerId || '';
        this.generatedQuestions = Array.isArray(parsed.generatedQuestions) ? parsed.generatedQuestions : [];
        this.spinHistory = Array.isArray(parsed.spinHistory) ? parsed.spinHistory : [];
        this.soundEnabled = typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true;
        this.removeWinnerAfterSpin = typeof parsed.removeWinnerAfterSpin === 'boolean' ? parsed.removeWinnerAfterSpin : false;
        this.autoAddEnabled = typeof parsed.autoAddEnabled === 'boolean' ? parsed.autoAddEnabled : true;
        this.previewColor = pickDistinctColor(this.players);
      } catch {
        this.players = createStarterPlayers();
        this.questions = [...DEFAULT_QUESTIONS];
        this.previewColor = pickDistinctColor(this.players);
      }
    },
  },
});
