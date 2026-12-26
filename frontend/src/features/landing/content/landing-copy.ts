import type { LandingLocale } from "@/features/landing/types";

export type LandingCopy = {
  controls: {
    languages: {
      en: string;
      ptBR: string;
    };
    localeLabel: string;
    theme: {
      dark: string;
      label: string;
      light: string;
    };
  };
  finalCta: {
    body: string;
    eyebrow: string;
    primaryCta: string;
    secondaryCta: string;
    title: string;
  };
  footer: {
    copyright: string;
    groups: Array<{
      links: Array<{
        href: string;
        label: string;
      }>;
      title: string;
    }>;
    principle: string;
    statement: string;
  };
  header: {
    cta: string;
    nav: Array<{
      href: string;
      label: string;
    }>;
    signIn: string;
    tagline: string;
  };
  hero: {
    badge: string;
    ctaPrimary: string;
    ctaSecondary: string;
    headline: string;
    preview: {
      dailyFlow: string;
      dailyFlowCaption: string;
      metrics: Array<{
        detail: string;
        label: string;
        value: string;
      }>;
      rows: Array<{
        badge: string;
        detail: string;
        status: "done" | "live" | "next";
        title: string;
      }>;
      title: string;
      today: string;
    };
    principles: string[];
    subheadline: string;
  };
  pillars: {
    cards: Array<{
      description: string;
      key: "habits" | "focus" | "fitness";
      kicker: string;
      stat: string;
      value: string;
    }>;
    description: string;
    eyebrow: string;
    footerLabel: string;
    title: string;
  };
  problem: {
    description: string;
    eyebrow: string;
    panels: Array<{
      body: string;
      title: string;
    }>;
    title: string;
  };
  solution: {
    description: string;
    eyebrow: string;
    points: Array<{
      body: string;
      kicker: string;
      title: string;
    }>;
    title: string;
  };
  workflow: {
    description: string;
    eyebrow: string;
    highlights: Array<{
      body: string;
      kicker: string;
      title: string;
    }>;
    rows: Array<{
      body: string;
      step: string;
    }>;
    title: string;
    todayView: {
      label: string;
      stats: Array<{
        label: string;
        value: string;
      }>;
      title: string;
      unifiedRows: Array<{
        label: string;
        note: string;
        progress: string;
        width: string;
      }>;
    };
  };
};

export const landingCopy: Record<LandingLocale, LandingCopy> = {
  en: {
    controls: {
      languages: {
        en: "EN",
        ptBR: "PT",
      },
      localeLabel: "Language",
      theme: {
        dark: "Dark",
        label: "Theme",
        light: "Light",
      },
    },
    finalCta: {
      body: "Coreflow gives disciplined people one calm place to decide and do the work.",
      eyebrow: "Start the system",
      primaryCta: "Start your system",
      secondaryCta: "Sign in",
      title: "Stop tracking pieces. Start running the whole day.",
    },
    footer: {
      copyright: "Copyright 2026 Coreflow. All rights reserved.",
      groups: [
        {
          title: "Product",
          links: [
            { href: "#problem", label: "Why Coreflow" },
            { href: "#pillars", label: "Habits, focus and training" },
            { href: "#daily-flow", label: "Daily flow" },
          ],
        },
        {
          title: "Account",
          links: [
            { href: "/signup", label: "Start free" },
            { href: "/login", label: "Sign in" },
          ],
        },
      ],
      principle: "Consistency > intensity. Clarity > complexity.",
      statement: "A personal execution system for disciplined people.",
    },
    header: {
      cta: "Start free",
      nav: [
        { href: "#problem", label: "Why Coreflow" },
        { href: "#pillars", label: "Pillars" },
        { href: "#daily-flow", label: "Daily flow" },
      ],
      signIn: "Sign in",
      tagline: "Personal execution system",
    },
    hero: {
      badge: "Personal execution system",
      ctaPrimary: "Start your system",
      ctaSecondary: "See what is inside",
      headline: "Run the day with discipline.",
      preview: {
        dailyFlow: "Daily flow",
        dailyFlowCaption: "Single workspace",
        metrics: [
          { detail: "7 of 9 completed", label: "Habits", value: "07" },
          { detail: "2h 40m deep work", label: "Focus", value: "160" },
          { detail: "Strength session logged", label: "Training", value: "01" },
        ],
        rows: [
          {
            badge: "Done",
            detail: "Morning reading and journal",
            status: "done",
            title: "Habit block",
          },
          {
            badge: "Live",
            detail: "90 min strategy sprint",
            status: "live",
            title: "Focus session",
          },
          {
            badge: "Next",
            detail: "Upper body, 5 exercises",
            status: "next",
            title: "Training plan",
          },
        ],
        title: "Execution command center",
        today: "Example",
      },
      principles: [
        "Consistency > intensity",
        "Clarity > complexity",
        "Systems > motivation",
      ],
      subheadline:
        "Coreflow turns habits, deep work, and training into one execution rhythm: decide, act, repeat.",
    },
    pillars: {
      cards: [
        {
          description:
            "Keep the small commitments visible until they become automatic.",
          key: "habits",
          kicker: "Rituals",
          stat: "Streak clarity",
          value: "Daily baseline",
        },
        {
          description:
            "Protect deep work, measure real effort, and close the loop when the block is done.",
          key: "focus",
          kicker: "Deep work",
          stat: "Measured effort",
          value: "Session blocks",
        },
        {
          description:
            "Run workouts, preserve the record, and keep physical momentum inside the same system.",
          key: "fitness",
          kicker: "Training",
          stat: "Training momentum",
          value: "Workout logs",
        },
      ],
      description:
        "The product is built around the systems that make a disciplined day visible.",
      eyebrow: "Execution system",
      footerLabel: "Designed for",
      title: "One system for the work that has to get done.",
    },
    problem: {
      description:
        "Disciplined people lose momentum when execution is split across disconnected tools.",
      eyebrow: "The problem",
      panels: [
        {
          body: "Habits in one app. Focus sessions in another. Workouts somewhere else. The day becomes operationally noisy.",
          title: "Three tools. Three contexts.",
        },
        {
          body: "The friction is small in isolation, but it compounds. Consistency slips when the system asks for too many switches.",
          title: "Small friction. Large cost.",
        },
      ],
      title: "Execution gets weaker when the system is fragmented.",
    },
    solution: {
      description:
        "Coreflow gives you one place to run your day, one structure for execution, and one record of whether the system is working.",
      eyebrow: "Solution",
      points: [
        {
          body: "Habits, focus blocks, and training live in one execution layer.",
          kicker: "One place",
          title: "See the day clearly",
        },
        {
          body: "See the day, do the work, and close the loop without changing context.",
          kicker: "One workflow",
          title: "Move from intent to execution",
        },
        {
          body: "Progress is easier to trust when it is not scattered across disconnected histories.",
          kicker: "One source of truth",
          title: "Measure consistency honestly",
        },
      ],
      title:
        "One workflow for the parts of life that actually need disciplined execution.",
    },
    workflow: {
      description:
        "Your day should feel like one system, not a collection of separate intentions.",
      eyebrow: "Daily flow",
      highlights: [
        {
          body: "The product removes operational friction before it becomes missed execution.",
          kicker: "Less fragmentation",
          title: "Fewer context switches",
        },
        {
          body: "Planning and doing live in one system instead of separate apps.",
          kicker: "More consistency",
          title: "A tighter daily loop",
        },
      ],
      rows: [
        {
          body: "Review what must happen across habits, focus, and training before the day fragments.",
          step: "Open one daily view",
        },
        {
          body: "Move from planned execution to completed work inside the same system, not across tabs.",
          step: "Run the work",
        },
        {
          body: "Close the day seeing habits, focus, and training together.",
          step: "See what got done",
        },
      ],
      title: "Coreflow is designed around execution, not scattered tracking.",
      todayView: {
        label: "Example",
        stats: [
          { label: "Habits done", value: "3/4" },
          { label: "Focus minutes", value: "160" },
          { label: "Workouts", value: "1" },
        ],
        title: "One place to run the day",
        unifiedRows: [
          { label: "Habits", note: "Reading, hydration, mobility", progress: "3 of 4", width: "75%" },
          { label: "Focus", note: "Strategy sprint in progress", progress: "2h 40m", width: "68%" },
          { label: "Fitness", note: "Upper body in progress", progress: "2 of 5", width: "40%" },
        ],
      },
    },
  },
  "pt-BR": {
    controls: {
      languages: {
        en: "EN",
        ptBR: "PT",
      },
      localeLabel: "Idioma",
      theme: {
        dark: "Escuro",
        label: "Tema",
        light: "Claro",
      },
    },
    finalCta: {
      body: "Coreflow dá a pessoas disciplinadas um lugar calmo para decidir e executar.",
      eyebrow: "Comece o sistema",
      primaryCta: "Começar meu sistema",
      secondaryCta: "Entrar",
      title: "Pare de rastrear partes. Comece a conduzir o dia inteiro.",
    },
    footer: {
      copyright: "Copyright 2026 Coreflow. Todos os direitos reservados.",
      groups: [
        {
          title: "Produto",
          links: [
            { href: "#problem", label: "Por que Coreflow" },
            { href: "#pillars", label: "Hábitos, foco e treino" },
            { href: "#daily-flow", label: "Fluxo diário" },
          ],
        },
        {
          title: "Conta",
          links: [
            { href: "/signup", label: "Começar grátis" },
            { href: "/login", label: "Entrar" },
          ],
        },
      ],
      principle: "Consistência > intensidade. Clareza > complexidade.",
      statement: "Um sistema pessoal de execução para pessoas disciplinadas.",
    },
    header: {
      cta: "Começar grátis",
      nav: [
        { href: "#problem", label: "Por que Coreflow" },
        { href: "#pillars", label: "Pilares" },
        { href: "#daily-flow", label: "Fluxo diário" },
      ],
      signIn: "Entrar",
      tagline: "Sistema pessoal de execução",
    },
    hero: {
      badge: "Sistema pessoal de execução",
      ctaPrimary: "Começar meu sistema",
      ctaSecondary: "Ver o que tem dentro",
      headline: "Conduza o dia com disciplina.",
      preview: {
        dailyFlow: "Fluxo diário",
        dailyFlowCaption: "Espaço unificado",
        metrics: [
          { detail: "7 de 9 concluídos", label: "Hábitos", value: "07" },
          { detail: "2h40 de trabalho profundo", label: "Foco", value: "160" },
          { detail: "Treino de força registrado", label: "Treino", value: "01" },
        ],
        rows: [
          {
            badge: "Feito",
            detail: "Leitura matinal e journal",
            status: "done",
            title: "Bloco de hábito",
          },
          {
            badge: "Agora",
            detail: "Sprint estratégico de 90 min",
            status: "live",
            title: "Sessão de foco",
          },
          {
            badge: "Próximo",
            detail: "Membros superiores, 5 exercícios",
            status: "next",
            title: "Plano de treino",
          },
        ],
        title: "Centro de comando",
        today: "Exemplo",
      },
      principles: [
        "Consistência > intensidade",
        "Clareza > complexidade",
        "Sistemas > motivação",
      ],
      subheadline:
        "Coreflow transforma hábitos, trabalho profundo e treino em um ritmo único de execução: decidir, agir e repetir.",
    },
    pillars: {
      cards: [
        {
          description:
            "Mantenha os pequenos compromissos visíveis até que eles virem rotina.",
          key: "habits",
          kicker: "Rituais",
          stat: "Clareza de sequência",
          value: "Base diária",
        },
        {
          description:
            "Proteja trabalho profundo, meça esforço real e feche o ciclo quando o bloco terminar.",
          key: "focus",
          kicker: "Trabalho profundo",
          stat: "Esforço medido",
          value: "Blocos de foco",
        },
        {
          description:
            "Execute treinos, preserve o registro e mantenha o ritmo físico dentro do mesmo sistema.",
          key: "fitness",
          kicker: "Treino",
          stat: "Ritmo de treino",
          value: "Registros de treino",
        },
      ],
      description:
        "O produto foi construído em torno dos sistemas que tornam um dia disciplinado visível.",
      eyebrow: "Sistema de execução",
      footerLabel: "Pensado para",
      title: "Um sistema para o trabalho que precisa acontecer.",
    },
    problem: {
      description:
        "Pessoas disciplinadas perdem ritmo quando a execução fica dividida em ferramentas desconectadas.",
      eyebrow: "O problema",
      panels: [
        {
          body: "Hábitos em um app. Sessões de foco em outro. Treinos em outro lugar. O dia fica operacionalmente ruidoso.",
          title: "Três ferramentas. Três contextos.",
        },
        {
          body: "O atrito parece pequeno isoladamente, mas se acumula. A consistência cai quando o sistema exige trocas demais.",
          title: "Pequeno atrito. Custo alto.",
        },
      ],
      title: "A execução enfraquece quando o sistema é fragmentado.",
    },
    solution: {
      description:
        "Coreflow entrega um lugar para conduzir o dia, uma estrutura para executar e um registro claro de se o sistema está funcionando.",
      eyebrow: "Solução",
      points: [
        {
          body: "Hábitos, blocos de foco e treino vivem na mesma camada de execução.",
          kicker: "Um lugar",
          title: "Veja o dia com clareza",
        },
        {
          body: "Veja o dia, execute e feche o ciclo sem trocar de contexto.",
          kicker: "Um fluxo",
          title: "Saia da intenção para a execução",
        },
        {
          body: "É mais fácil confiar no progresso quando ele não está espalhado em históricos desconectados.",
          kicker: "Uma fonte de verdade",
          title: "Meça consistência com honestidade",
        },
      ],
      title:
        "Um fluxo único para as partes da vida que realmente exigem execução disciplinada.",
    },
    workflow: {
      description:
        "Seu dia deve funcionar como um único sistema, não como uma coleção de intenções separadas.",
      eyebrow: "Fluxo diário",
      highlights: [
        {
          body: "O produto remove atrito operacional antes que ele vire execução perdida.",
          kicker: "Menos fragmentação",
          title: "Menos trocas de contexto",
        },
        {
          body: "Planejar e executar vivem no mesmo sistema em vez de apps separados.",
          kicker: "Mais consistência",
          title: "Um ciclo diário mais firme",
        },
      ],
      rows: [
        {
          body: "Veja o que precisa acontecer em hábitos, foco e treino antes que o dia se fragmente.",
          step: "Abra uma única visão diária",
        },
        {
          body: "Passe do planejamento para a execução dentro do mesmo sistema, não entre abas.",
          step: "Execute o trabalho",
        },
        {
          body: "Feche o dia vendo hábitos, foco e treino juntos.",
          step: "Veja o que foi feito",
        },
      ],
      title: "Coreflow foi desenhado em torno da execução, não de rastreamento disperso.",
      todayView: {
        label: "Exemplo",
        stats: [
          { label: "Hábitos feitos", value: "3/4" },
          { label: "Minutos de foco", value: "160" },
          { label: "Treinos", value: "1" },
        ],
        title: "Um lugar para conduzir o dia",
        unifiedRows: [
          { label: "Hábitos", note: "Leitura, hidratação, mobilidade", progress: "3 de 4", width: "75%" },
          { label: "Foco", note: "Sprint estratégico em andamento", progress: "2h 40m", width: "68%" },
          { label: "Treino", note: "Membros superiores em andamento", progress: "2 de 5", width: "40%" },
        ],
      },
    },
  },
};


