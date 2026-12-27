import type { LandingLocale } from "@/features/landing/types";

const en = {
  "controls": {
    "languages": {
      "en": "EN",
      "ptBR": "PT"
    },
    "localeLabel": "Language",
    "theme": {
      "dark": "Dark",
      "label": "Theme",
      "light": "Light"
    }
  },
  "header": {
    "cta": "Create account",
    "signIn": "Sign in",
    "nav": [
      {
        "href": "#habits",
        "label": "Habits"
      },
      {
        "href": "#focus",
        "label": "Focus"
      },
      {
        "href": "#training",
        "label": "Training"
      },
      {
        "href": "#questions",
        "label": "Questions"
      }
    ]
  },
  "hero": {
    "title": "Your day, one loop at a time.",
    "body": "Habits, focus and training in one place. Every day kept, focus block or set completes a loop.",
    "primary": "Create a free account",
    "account": "Go to my account",
    "secondary": "See how it works",
    "signIn": "I have an account",
    "habit": "Walk",
    "mark": "Mark Walk today",
    "examples": "Examples",
    "tabs": ["Habit", "Focus", "Training"],
    "play": "Play the demo",
    "pause": "Pause the demo",
    "focusTitle": "Focus, cycle 2 of 4",
    "focusTask": "Derivatives worksheet",
    "load": "130 kg",
    "sets": "{done} of 4 sets",
    "hints": [
      "Example. Press the center to mark today.",
      "A focus block, sped up.",
      "Example. Each set closes a loop."
    ]
  },
  "habits": {
    "title": "Not every habit has to be daily.",
    "body": "Pick 1 to 7 days a week. Each marked day closes a loop, and the goal starts again on Monday.",
    "names": [
      "Read 10 pages",
      "Drink 2 liters of water",
      "Stretch",
      "Study Spanish",
      "Sleep before 11pm"
    ],
    "markPrefix": "Mark today:",
    "progress": "{done} of {goal} days this week",
    "complete": "Weekly goal met"
  },
  "focus": {
    "title": "Plan the block. Then just start.",
    "body": "Line up your sessions and choose focus and break times. What you finish stays in the history.",
    "cycle": "Focus, cycle 2 of 4",
    "start": "Resume",
    "pause": "Pause",
    "again": "Watch again",
    "breakTime": "Break time",
    "queue": [
      "Review cell respiration",
      "Derivatives worksheet",
      "Chapter 4 summary"
    ]
  },
  "training": {
    "title": "How much did you lift last time?",
    "body": "The answer is already on screen. Adjust the load, finish the set and the rest starts on its own. Close the page and you pick up where you left off.",
    "exercise": "Leg press",
    "alt": "Person doing a leg press",
    "last": "Last time: 4 x 10 at 120 kg",
    "load": "Load",
    "reps": "Reps",
    "finish": "Finish set {set}",
    "rest": "Rest",
    "skip": "Skip",
    "restart": "Start over",
    "setsDone": "{done} of 4 sets done",
    "playImage": "Play the exercise animation",
    "pauseImage": "Pause the exercise animation",
    "catalog": [
      "Back squat",
      "Bench press",
      "Lat pulldown",
      "Push-up",
      "Pull-up"
    ]
  },
  "faq": {
    "title": "Before you create an account",
    "items": [
      [
        "Is it free?",
        "Yes. Every feature is open and there is no paid plan."
      ],
      [
        "Do I need to install it?",
        "No. Coreflow opens in the browser on a computer or phone. If you want an icon on your home screen, you can install it from the browser."
      ],
      [
        "Does it work offline?",
        "No. You need a connection to see and record your day."
      ],
      [
        "Does it send reminders?",
        "Not yet. You open Coreflow when you want to see what is left."
      ],
      [
        "Which languages?",
        "English and Portuguese. You can switch at the top of the page. Exercise names and steps are in Portuguese for now."
      ]
    ]
  },
  "final": {
    "title": "Start with one habit."
  },
  "credits": {
    "back": "Back to home",
    "title": "Credits",
    "exercisesTitle": "Exercise catalog",
    "catalog": "The catalog has 65 exercises with images and step-by-step instructions, in Portuguese for now.",
    "source": "Images adapted from",
    "author": "by Laurent Wu",
    "changes": "Changes: selection of exercises, translation and adaptation of the texts, and still frames taken from the animations.",
    "examplesTitle": "About the home page",
    "examples": "The data shown on the home page is an example."
  },
  "footer": {
    "label": "Footer",
    "copyright": "Copyright 2026 Coreflow.",
    "credits": "Credits"
  }
};

export type LandingCopy = Omit<typeof en, "faq"> & {
  faq: { title: string; items: string[][] };
};

export const landingCopy: Record<LandingLocale, LandingCopy> = {
  en,
  "pt-BR": {
    "controls": {
      "languages": {
        "en": "EN",
        "ptBR": "PT"
      },
      "localeLabel": "Idioma",
      "theme": {
        "dark": "Escuro",
        "label": "Tema",
        "light": "Claro"
      }
    },
    "header": {
      "cta": "Criar conta",
      "signIn": "Entrar",
      "nav": [
        {
          "href": "#habits",
          "label": "Hábitos"
        },
        {
          "href": "#focus",
          "label": "Foco"
        },
        {
          "href": "#training",
          "label": "Treino"
        },
        {
          "href": "#questions",
          "label": "Perguntas"
        }
      ]
    },
    "hero": {
      "title": "Seu dia, uma volta de cada vez.",
      "body": "Hábitos, foco e treino no mesmo lugar. Cada dia cumprido, bloco de foco ou série completa uma volta.",
      "primary": "Criar conta grátis",
      "account": "Ir para minha conta",
      "secondary": "Ver como funciona",
      "signIn": "Já tenho conta",
      "habit": "Caminhar",
      "mark": "Marcar Caminhar hoje",
      "examples": "Exemplos",
      "tabs": ["Hábito", "Foco", "Treino"],
      "play": "Reproduzir a demonstração",
      "pause": "Pausar a demonstração",
      "focusTitle": "Foco, ciclo 2 de 4",
      "focusTask": "Lista de derivadas",
      "load": "130 kg",
      "sets": "{done} de 4 séries",
      "hints": [
        "Exemplo. Toque no centro para marcar o dia.",
        "Um bloco de foco, acelerado.",
        "Exemplo. Cada série fecha uma volta."
      ]
    },
    "habits": {
      "title": "Nem todo hábito precisa ser diário.",
      "body": "Escolha de 1 a 7 dias por semana. Cada dia marcado fecha uma volta, e a meta recomeça na segunda-feira.",
      "names": [
        "Ler 10 páginas",
        "Beber 2 litros de água",
        "Alongar",
        "Estudar inglês",
        "Dormir antes das 23h"
      ],
      "markPrefix": "Marcar hoje:",
      "progress": "{done} de {goal} dias nesta semana",
      "complete": "Meta da semana cumprida"
    },
    "focus": {
      "title": "Planeje o bloco. Depois, só comece.",
      "body": "Monte a fila de sessões e escolha o tempo de foco e de pausa. O que você concluir fica no histórico.",
      "cycle": "Foco, ciclo 2 de 4",
      "start": "Continuar",
      "pause": "Pausar",
      "again": "Ver de novo",
      "breakTime": "Hora da pausa",
      "queue": [
        "Revisar respiração celular",
        "Lista de derivadas",
        "Resumo do capítulo 4"
      ]
    },
    "training": {
      "title": "Quanto peso foi da última vez?",
      "body": "A resposta já está na tela. Ajuste a carga, conclua a série e o descanso começa sozinho. Se fechar a página, você volta de onde parou.",
      "exercise": "Leg press",
      "alt": "Pessoa fazendo leg press",
      "last": "Última vez: 4 x 10 com 120 kg",
      "load": "Carga",
      "reps": "Repetições",
      "finish": "Concluir série {set}",
      "rest": "Descanso",
      "skip": "Pular",
      "restart": "Recomeçar",
      "setsDone": "{done} de 4 séries concluídas",
      "playImage": "Ver a animação do exercício",
      "pauseImage": "Pausar a animação do exercício",
      "catalog": [
        "Agachamento livre",
        "Supino reto",
        "Puxada na polia",
        "Flexão de braço",
        "Barra fixa"
      ]
    },
    "faq": {
      "title": "Antes de criar a conta",
      "items": [
        [
          "É grátis?",
          "Sim. Todas as funções estão liberadas e não há plano pago."
        ],
        [
          "Preciso instalar?",
          "Não. O Coreflow abre no navegador do computador e do celular. Se quiser um ícone na tela inicial, dá para instalar pelo próprio navegador."
        ],
        [
          "Funciona sem internet?",
          "Não. É preciso estar conectado para ver e registrar o seu dia."
        ],
        [
          "Ele manda lembretes?",
          "Ainda não. Você abre o Coreflow quando quiser ver o que falta."
        ],
        [
          "Em que idiomas?",
          "Português e inglês. A troca fica no topo da página."
        ]
      ]
    },
    "final": {
      "title": "Comece por um hábito."
    },
    "credits": {
      "back": "Voltar ao início",
      "title": "Créditos",
      "exercisesTitle": "Catálogo de exercícios",
      "catalog": "O catálogo traz 65 exercícios com imagem e passo a passo.",
      "source": "Imagens adaptadas de",
      "author": "de Laurent Wu",
      "changes": "Mudanças: seleção dos exercícios, tradução e adaptação dos textos e quadros parados tirados das animações.",
      "examplesTitle": "Sobre a página inicial",
      "examples": "Os dados mostrados na página inicial são exemplos."
    },
    "footer": {
      "label": "Rodapé",
      "copyright": "Copyright 2026 Coreflow.",
      "credits": "Créditos"
    }
  },
};
