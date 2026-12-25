// Dati tipici per filamento.
// Fonti: pratica comune dei produttori di stampanti e filamenti (schede tecniche e guide di stampa).
// I valori sono indicativi: vanno sempre provati sulla propria stampante.

window.STAMPA3D = {
  filamenti: {
    pla: {
      nome: "PLA",
      ugello: "200–215 °C",
      piano: "55–60 °C",
      supporto: "5–10 °C in meno",
      zGap: 0.20,
      zRange: [0.18, 0.25],
      densita: 12,
      angolo: 50,
      tempDelta: 10,
      tolleranze: { fisso: 0.05, scorrevole: 0.15, libero: 0.30 },
      nota: "Il più facile da stampare. Supporti facili da togliere e giochi piccoli."
    },
    petg: {
      nome: "PETG",
      ugello: "230–245 °C",
      piano: "70–80 °C",
      supporto: "5–10 °C in meno",
      zGap: 0.28,
      zRange: [0.25, 0.30],
      densita: 15,
      angolo: 45,
      tempDelta: 10,
      tolleranze: { fisso: 0.10, scorrevole: 0.20, libero: 0.35 },
      nota: "Si attacca con facilità: servono giochi maggiori e supporti più distanti."
    },
    tpu: {
      nome: "TPU",
      ugello: "215–230 °C",
      piano: "40–50 °C",
      supporto: "10 °C in meno",
      zGap: 0.28,
      zRange: [0.25, 0.30],
      densita: 12,
      angolo: 42,
      tempDelta: 10,
      tolleranze: { fisso: 0.15, scorrevole: 0.25, libero: 0.45 },
      nota: "Flessibile: si comprime e si allunga. Stampa lento e usa giochi ampi."
    },
    abs: {
      nome: "ABS / ASA",
      ugello: "240–260 °C",
      piano: "90–100 °C",
      supporto: "5–10 °C in meno",
      zGap: 0.18,
      zRange: [0.15, 0.20],
      densita: 18,
      angolo: 45,
      tempDelta: 8,
      tolleranze: { fisso: 0.10, scorrevole: 0.20, libero: 0.35 },
      nota: "Si ritira raffreddando: camera chiusa e giochi un po' più larghi del PLA."
    }
  },

  accoppiamenti: {
    fisso: {
      nome: "Fisso (a pressione)",
      descrizione: "Le parti restano unite e non devono muoversi. Il perno entra con una leggera forza e tiene."
    },
    scorrevole: {
      nome: "Scorrevole",
      descrizione: "Una parte si muove dentro l'altra senza gioco eccessivo, per esempio una cerniera o una guida."
    },
    libero: {
      nome: "Libero",
      descrizione: "Una parte entra ed esce con facilità, per esempio un coperchio o una parte che si smonta spesso."
    }
  }
};
