export const dashboardCopy = {
  en: {
    common: {
      notSpecified: "Not specified",
      slashSeparator: " / ",
    },
    header: {
      navLabel: "Dashboard",
      nav: {
        overview: "Overview",
        focus: "Focus",
        habits: "Habits",
        fitness: "Fitness",
      },
      userMenu: {
        accountLabel: "Account",
        login: "Log in",
        signedInAs: "Signed in as",
        fallbackUser: "Coreflow user",
        signOut: "Sign out",
      },
    },
    dashboard: {
      badge: "Today view",
      title: "Your day, in command.",
      description:
        "See what needs action, resume what is already moving, and close the day with one record of execution.",
      summary: {
        title: "Execution control",
        description:
          "Start with open loops. Keep the day moving from one surface.",
        habitsProgress: (completed: number, total: number) =>
          `${completed}/${total} habits checked`,
        focusProgress: (today: number, week: number) =>
          `${formatDuration(today)} focused today · ${formatDuration(week)} this week`,
        modulesInMotion: (value: number) => `${value}/3 systems moving`,
      },
      ftue: {
        badge: "Starter day",
        title: "Coreflow is ready before your data is.",
        description:
          "Use this starting state to feel the loop: set one baseline, run one focused block, then add training when you are ready.",
        progress: "0/3 started",
        starterRows: [
          {
            action: "Create the first habit",
            description: "Pick one small action you can check off today.",
            href: "/dashboard/habits",
            title: "Set the daily baseline",
          },
          {
            action: "Plan a focus block",
            description: "Give the timer a clear target before you start.",
            href: "/dashboard/focus",
            title: "Protect one work block",
          },
          {
            action: "Open training",
            description: "Create a plan when physical execution belongs in the day.",
            href: "/dashboard/fitness",
            title: "Prepare training",
          },
        ],
      },
      moduleCards: {
        habits: {
          eyebrow: "Rituals",
          title: "Daily baseline",
          ready: "Daily routine is on track.",
          empty: "No daily baseline yet. Create the first habit to give the day structure.",
          pending: (count: number) => `${count} habits still need a check-in`,
          completed: (completed: number, total: number) =>
            `${completed}/${total} completed today`,
          openAction: "Open habits",
        },
        focus: {
          eyebrow: "Deep work",
          title: "Focus queue",
          active: (title: string) => `Active session: ${title}`,
          next: (title: string) => `Next up: ${title}`,
          empty: "No deep work block is planned yet.",
          summary: (completed: number, pending: number) =>
            `${completed} completed · ${pending} pending`,
          resumeAction: "Resume focus",
          planAction: "Open focus",
        },
        fitness: {
          eyebrow: "Training",
          title: "Training execution",
          active: (name: string) => `Workout in progress: ${name}`,
          activeFallback: "Workout in progress",
          latest: (name: string) => `Latest workout: ${name}`,
          empty: "No workout plan is ready yet.",
          progress: (completed: number, total: number, remaining: number) =>
            `${completed}/${total} completed · ${remaining} remaining`,
          readyPlans: (count: number) => `${count} plans ready`,
          skipped: (count: number) => `${count} skipped`,
          resumeAction: "Resume workout",
          buildAction: "Open fitness",
        },
      },
      quickActions: {
        title: "Keep the day moving",
        description:
          "Choose the smallest useful action that moves the day forward.",
        createHabit: "Create habit",
        planFocusSession: "Plan focus session",
        startFocus: "Start focus",
        openWorkoutBuilder: "Open workout builder",
      },
      nextAction: {
        title: "Recommended move",
        reasons: {
          firstRun: "Start with one habit. It gives the dashboard a real signal and lets you feel the execution loop immediately.",
          resumeFocus: "You already have a focus session in motion. Pick it back up before context drifts.",
          resumeWorkout: "Your workout is already open. Finishing it now keeps the execution history clean.",
          habitsPending: (count: number) => `${count} habits still need a check-in. Clear those first so the day starts with visible progress.`,
          nextFocus: (title: string) => `Your next planned focus block is ${title}. Start there when you are ready for deeper work.`,
          readyWorkout: "A workout plan is ready to run. Use it when you want a more structured execution block.",
          firstStep: "There is no daily momentum yet. Start with one habit so the dashboard has something real to track.",
        },
      },
      secondaryMetrics: {
        title: "Daily signals",
        description:
          "The original dashboard metrics stay here as a secondary read on system health.",
      },
      metrics: {
        habitsToday: {
          label: "Habits completed today",
          detail:
            "Daily completions are powered by habit log entries for the current day.",
        },
        completionRate: {
          label: "Daily completion rate",
          detail:
            "A quick signal for whether your day is keeping pace with your targets.",
        },
        longestStreak: {
          label: "Longest active streak",
          detail:
            "Computed from consecutive completion dates so streaks survive refreshes and deploys.",
        },
        modulesInProgress: {
          label: "Modules in progress",
          detail: "Counts modules with saved records for the signed-in user.",
        },
      },
      habitMomentum: {
        title: "Habit momentum",
        description:
          "Keep the unfinished habits visible so you can close the loop without hunting through the module.",
        emptyTitle: "No habits yet",
        emptyDescription:
          "Create your first habit to give the day a repeatable starting point.",
        emptyAction: "Create a habit",
        doneToday: "Done today",
        pending: "Pending",
        habitStats: (currentStreak: number, completionsThisWeek: number) =>
          `${currentStreak} day streak · ${completionsThisWeek} completions this week`,
      },
    },
    habits: {
      badge: "Habits",
      title: "Install the daily baseline.",
      description:
        "Create repeatable commitments, check them off today, and keep the system honest.",
      summary: {
        active: "Active habits",
        doneToday: "Done today",
        bestStreak: "Best streak",
      },
      form: {
        title: "Create habit",
        description:
          "Start with something small enough to repeat without negotiating with yourself.",
        name: "Name",
        namePlaceholder: "Read for 20 minutes",
        descriptionLabel: "Description",
        descriptionPlaceholder: "Optional note or why it matters",
        targetDays: "Target days per week",
        pending: "Creating habit...",
        submit: "Save habit",
        success: "Daily baseline added.",
        successHint: "Mark it once today and the dashboard starts carrying real momentum.",
      },
      list: {
        title: "Habit list",
        description:
          "Daily completions stay separate from the habit itself, so checking in today never distorts the long-term pattern.",
        emptyTitle: "Start your day with one action",
        emptyDescription:
          "Create a small baseline habit, mark it complete, and Coreflow starts showing real daily progress.",
        emptyAction: "Create first habit",
        emptyHint: "A good first habit is daily, visible, and easy to confirm in under a minute.",
        doneToday: "Done today",
        needsCheckIn: "Needs check-in",
        details: "Details",
        continuityLabel: "Weekly continuity",
        undoToday: "Undo today",
        markComplete: "Mark complete",
        toggleSuccess: "Saved for today. The day is already carrying it forward.",
        deleteSuccess: "Habit removed.",
        deleteLabel: (name: string) => `Delete ${name}`,
        habitStats: (
          currentStreak: number,
          completionsThisWeek: number,
          frequencyPerWeek: number,
        ) => [
          `${currentStreak} day streak`,
          `${completionsThisWeek} completions this week`,
          `${frequencyPerWeek} target days / week`,
        ],
      },
    },
    fitness: {
      badge: "Fitness",
      title: "Run training without losing the record.",
      description:
        "Search the catalog, build a plan, execute it, and keep the completed work traceable.",
      initialLoadError:
        "Fitness data could not be loaded yet. Check your connection, then search again.",
      fallbackError: "Something went wrong.",
      planCreated: "Workout plan created. It is ready for real execution.",
      exerciseAdded: "Exercise added. The plan is taking shape.",
      exerciseRemoving: "Removing exercise...",
      exerciseRemoved: "Exercise removed from the workout.",
      workoutLogged: "Workout logged. The record is locked in.",
      addExerciseBeforeStarting:
        "Add at least one exercise before starting this workout.",
      createPlanFirst: "Create a workout plan and select an exercise first.",
      addExerciseBeforeLogging:
        "Add at least one exercise before logging this workout.",
      noExercisesCompleted:
        "Mark at least one exercise as completed before logging this workout.",
      defaults: {
        planName: "Leg day",
        planDescription: "A focused plan built from the exercise catalog.",
      },
      metrics: {
        results: "Results",
        plans: "Plans",
        inPlan: "In plan",
      },
      catalog: {
        title: "Exercise catalog",
        description:
          "Pick an exercise to watch the movement and add it to your plan.",
        searchAria: "Search exercises",
        searchPlaceholder: "chest press, squat, shoulder press",
        searchButton: "Search",
        credit: "Animations by Laurent Wu, adapted:",
        showMore: "Show more",
        showing: (visible: number, total: number) =>
          `Showing ${visible} of ${total}`,
        loading: "Loading exercises...",
        noResults:
          "No exercises yet. Try a broader search like squat or press.",
        equipment: (value: string) => `Equipment: ${value}`,
      },
      inspector: {
        category: "Category",
        categoryFallback: "Catalog movement",
        contextDescription: (bodyPart: string, target: string, equipment: string) =>
          `A ${bodyPart.toLowerCase()} movement focused on ${target.toLowerCase()}, configured here with ${equipment.toLowerCase()} in mind.`,
        contextTitle: "Movement context",
        difficulty: "Difficulty",
        difficultyFallback: "Not specified",
        emptyTitle: "Select an exercise",
        emptyDescription:
          "Pick a catalog result to inspect media, details, and workout settings.",
        equipment: "Equipment",
        executionTitle: "Execution steps",
        metadataTitle: "Exercise metadata",
        selected: "Selected",
        loadingDetails: "Loading details",
        muscleGroupsTitle: "Muscle groups",
        setupTitle: "Workout setup",
        formNotes: "Form notes",
        sets: "Sets",
        reps: "Reps",
        restSeconds: "Rest sec",
        notes: "Notes",
        notesPlaceholder: "Tempo, range, warm-up, or coaching cue",
        addToWorkout: "Add to workout",
        alsoUses: (muscles: string) => `Also uses ${muscles}.`,
        decrease: (label: string) => `Decrease ${label}`,
        increase: (label: string) => `Increase ${label}`,
      },
      plan: {
        count: (value: number) => `${value} ${value === 1 ? "exercise" : "exercises"}`,
        setsOfReps: (sets: number, reps: number) => `${sets} ${sets === 1 ? "set" : "sets"} of ${reps}`,
        newPlan: "New plan",
        remove: (name: string) => `Remove ${name}`,
      },
      builder: {
        title: "Workout builder",
        description: "Create a plan, then add exercises from the catalog.",
        planName: "Plan name",
        planDescription: "Description",
        savePlan: "Save workout plan",
        noWorkout: "No workout yet",
        noWorkoutDescription:
          "Create a starter plan, add one exercise, and the workout can become an active session.",
        emptyPlan:
          "Search the catalog and add the first exercise. Sets, reps, rest, and notes will stay attached to the plan.",
        progressCompleted: (completed: number, total: number) =>
          `${completed}/${total} completed`,
        progressRemaining: (remaining: number) => `${remaining} remaining`,
        markComplete: "Completed",
        markPending: "Pending",
        sets: "Sets",
        reps: "Reps",
        rest: "Rest",
        weight: "Weight",
        weightUnit: "kg",
        notes: "Notes",
        finishSessionBeforeEditing:
          "Finish or cancel the active workout before changing this plan.",
      },
      session: {
        activeTitle: (name: string) => `Active workout: ${name}`,
        inProgress: "In progress",
        started: "Workout started. Progress now stays with you as you train.",
        startedAt: (value: string) => `Started: ${value}`,
        startAction: "Start workout",
        startFirst: "Start a workout to track progress exercise by exercise.",
        resumeHint:
          "Start the workout to save progress as you complete each exercise. You can leave and resume later.",
        resumeReady: "A workout is already in progress. Resume it below.",
        exerciseCompleted: "Exercise closed cleanly.",
        exerciseReset: "Exercise moved back into the active set.",
        exerciseUpdated: "Exercise settings saved.",
        finishAction: "Finish workout",
        finished: "Workout finished. The session is now part of your record.",
        cancelAction: "Cancel workout",
        cancelled: "Workout cancelled.",
        liveLabel: "Live session",
        savingExercise: "Saving exercise changes...",
      },
      runner: {
        adjust: "Adjust sets and rest",
        completed: "Completed",
        decimal: ".",
        exercisesDone: (done: number, total: number) => `${done} of ${total} exercises`,
        finishSet: (set: number) => `Finish set ${set}`,
        howTo: "How to do it",
        lastTime: (sets: number, reps: number, weight: number | null) =>
          `Last time: ${sets} x ${reps}${weight ? ` with ${weight} kg` : ""}`,
        position: (current: number, total: number) => `${current} of ${total}`,
        rest: "Rest",
        set: (set: number) => `Set ${set}`,
        setsProgress: (done: number, total: number) => `${done} of ${total} sets`,
        skip: "Skip",
      },
      logs: {
        title: "Workout logs",
        description:
          "Record completed plans without changing the plan template.",
        detailCta: "View details",
        empty: "Completed workouts will appear here.",
        emptyHint:
          "Start a workout, mark at least one exercise complete, and finish it to create the first training record.",
        completedAt: (value: string) => `Completed: ${value}`,
        completedStatus: "Completed",
        exerciseCount: (value: number) => `${value} exercises logged`,
        progress: (completed: number, total: number) =>
          `${completed}/${total} completed`,
        skippedStatus: "Skipped",
        skippedCount: (value: number) => `${value} skipped`,
        summaryLabel: "Exercise summary",
      },
      history: {
        backToFitness: "Back to Fitness",
        emptyExercises: "No logged exercises were saved for this workout.",
        notFoundDescription:
          "That workout log was not found or is no longer available for this account.",
        notFoundTitle: "Workout not found",
      },
      detail: {
        completedBadge: "Completed workout",
        completionRatio: (completed: number, total: number) =>
          `${completed}/${total} completed`,
        completedLabel: "Completed",
        duration: (minutes: number) => `${minutes} min`,
        exerciseSummary: "Logged exercises",
        notes: "Notes",
        skippedLabel: "Skipped",
        startedFrom: (name: string) => `From plan: ${name}`,
      },
    },
  },
  "pt-BR": {
    common: {
      notSpecified: "Não informado",
      slashSeparator: " / ",
    },
    header: {
      navLabel: "Dashboard",
      nav: {
        overview: "Visão geral",
        habits: "Hábitos",
        focus: "Foco",
        fitness: "Treino",
      },
      userMenu: {
        accountLabel: "Conta",
        login: "Entrar",
        signedInAs: "Conectado como",
        fallbackUser: "Usuário Coreflow",
        signOut: "Sair",
      },
    },
    dashboard: {
      badge: "Hoje",
      title: "Seu dia sob comando.",
      description:
        "Veja o que precisa de ação, retome o que já está em movimento e feche o dia com um único registro de execução.",
      summary: {
        title: "Controle de execução",
        description:
          "Comece pelos ciclos abertos. Mantenha o dia em movimento em uma única superfície.",
        habitsProgress: (completed: number, total: number) =>
          `${completed}/${total} hábitos marcados`,
        focusProgress: (today: number, week: number) =>
          `${formatDuration(today)} de foco hoje · ${formatDuration(week)} nesta semana`,
        modulesInMotion: (value: number) => `${value}/3 sistemas em movimento`,
      },
      ftue: {
        badge: "Dia inicial",
        title: "Coreflow já está pronto antes dos seus dados.",
        description:
          "Use este estado inicial para sentir o ciclo: defina uma base, execute um bloco de foco e adicione treino quando fizer sentido.",
        progress: "0/3 iniciados",
        starterRows: [
          {
            action: "Criar o primeiro hábito",
            description: "Escolha uma ação pequena para marcar ainda hoje.",
            href: "/dashboard/habits",
            title: "Definir a base diária",
          },
          {
            action: "Planejar foco",
            description: "Dê ao timer um alvo claro antes de começar.",
            href: "/dashboard/focus",
            title: "Proteger um bloco",
          },
          {
            action: "Abrir treino",
            description: "Crie um plano quando a execução física entrar no dia.",
            href: "/dashboard/fitness",
            title: "Preparar treino",
          },
        ],
      },
      moduleCards: {
        habits: {
          eyebrow: "Rituais",
          title: "Base diária",
          ready: "A rotina diária está em dia.",
          empty:
            "Nenhuma base diária ainda. Crie o primeiro hábito para dar estrutura ao dia.",
          pending: (count: number) =>
            `${count} hábitos ainda precisam de check-in`,
          completed: (completed: number, total: number) =>
            `${completed}/${total} concluídos hoje`,
          openAction: "Abrir hábitos",
        },
        focus: {
          eyebrow: "Trabalho profundo",
          title: "Fila de foco",
          active: (title: string) => `Sessão ativa: ${title}`,
          next: (title: string) => `Próxima: ${title}`,
          empty: "Nenhum bloco de trabalho profundo planejado ainda.",
          summary: (completed: number, pending: number) =>
            `${completed} concluídas · ${pending} pendentes`,
          resumeAction: "Retomar foco",
          planAction: "Abrir foco",
        },
        fitness: {
          eyebrow: "Treino",
          title: "Execução física",
          active: (name: string) => `Treino em andamento: ${name}`,
          activeFallback: "Treino em andamento",
          latest: (name: string) => `Último treino: ${name}`,
          empty: "Nenhum plano de treino pronto ainda.",
          progress: (completed: number, total: number, remaining: number) =>
            `${completed}/${total} concluídos · ${remaining} restantes`,
          readyPlans: (count: number) => `${count} planos prontos`,
          skipped: (count: number) => `${count} pulados`,
          resumeAction: "Retomar treino",
          buildAction: "Abrir treino",
        },
      },
      quickActions: {
        title: "Manter o dia em movimento",
        description:
          "Escolha a menor ação útil que faz o dia avançar.",
        createHabit: "Criar hábito",
        planFocusSession: "Planejar foco",
        startFocus: "Iniciar foco",
        openWorkoutBuilder: "Abrir treino",
      },
      nextAction: {
        title: "Movimento recomendado",
        reasons: {
          firstRun: "Comece por um hábito. Ele dá ao dashboard um sinal real e mostra o ciclo de execução imediatamente.",
          resumeFocus: "Você já tem uma sessão de foco em andamento. Retome antes que o contexto esfrie.",
          resumeWorkout: "Seu treino já está aberto. Finalizar agora mantém o histórico de execução limpo.",
          habitsPending: (count: number) => `${count} hábitos ainda precisam de check-in. Resolva isso primeiro para o dia ganhar progresso visível.`,
          nextFocus: (title: string) => `Seu próximo bloco planejado de foco é ${title}. Comece por ele quando quiser entrar em trabalho profundo.`,
          readyWorkout: "Já existe um plano de treino pronto para executar. Use quando quiser um bloco mais estruturado.",
          firstStep: "Ainda não existe ritmo no dia. Comece por um hábito para o dashboard ter algo real para acompanhar.",
        },
      },
      secondaryMetrics: {
        title: "Sinais do dia",
        description:
          "As métricas originais continuam aqui como leitura secundária da saúde do sistema.",
      },
      metrics: {
        habitsToday: {
          label: "Hábitos concluídos hoje",
          detail:
            "Conclusões diárias usam registros de hábito criados para o dia atual.",
        },
        completionRate: {
          label: "Taxa diária de conclusão",
          detail:
            "Um sinal rápido para saber se o dia está acompanhando suas metas.",
        },
        longestStreak: {
          label: "Maior sequência ativa",
          detail:
            "Calculada por datas consecutivas para manter as sequências após recarregamentos e deploys.",
        },
        modulesInProgress: {
          label: "Módulos em progresso",
          detail:
            "Conta módulos com registros salvos para o usuário conectado.",
        },
      },
      habitMomentum: {
        title: "Ritmo dos hábitos",
        description:
          "Mantenha os hábitos inacabados visíveis para fechar o ciclo sem precisar procurar no módulo.",
        emptyTitle: "Nenhum hábito ainda",
        emptyDescription:
          "Crie seu primeiro hábito para dar ao dia um ponto de partida repetível.",
        emptyAction: "Criar hábito",
        doneToday: "Feito hoje",
        pending: "Pendente",
        habitStats: (currentStreak: number, completionsThisWeek: number) =>
          `${currentStreak} dias de sequência · ${completionsThisWeek} conclusões nesta semana`,
      },
    },
    habits: {
      badge: "Hábitos",
      title: "Instale a base diária.",
      description:
        "Crie compromissos repetíveis, marque o que foi feito hoje e mantenha o sistema honesto.",
      summary: {
        active: "Hábitos ativos",
        doneToday: "Feitos hoje",
        bestStreak: "Melhor sequência",
      },
      form: {
        title: "Criar hábito",
        description:
          "Comece com algo pequeno o bastante para repetir sem negociar consigo mesmo.",
        name: "Nome",
        namePlaceholder: "Ler por 20 minutos",
        descriptionLabel: "Descrição",
        descriptionPlaceholder: "Nota opcional ou motivo importante",
        targetDays: "Dias alvo por semana",
        pending: "Criando hábito...",
        submit: "Salvar hábito",
        success: "Base diária adicionada.",
        successHint: "Marque uma vez hoje e o dashboard começa a carregar ritmo real.",
      },
      list: {
        title: "Lista de hábitos",
        description:
          "As conclusões diárias ficam separadas do hábito em si, então marcar hoje nunca distorce o padrão de longo prazo.",
        emptyTitle: "Comece o dia com uma ação",
        emptyDescription:
          "Crie uma pequena base diária, marque como concluída e o Coreflow passa a mostrar progresso real.",
        emptyAction: "Criar primeiro hábito",
        emptyHint: "Um bom primeiro hábito é diário, visível e fácil de confirmar em menos de um minuto.",
        doneToday: "Feito hoje",
        needsCheckIn: "Precisa check-in",
        details: "Detalhes",
        continuityLabel: "Continuidade semanal",
        undoToday: "Desfazer hoje",
        markComplete: "Marcar concluído",
        toggleSuccess: "Salvo para hoje. O dia já leva isso adiante.",
        deleteSuccess: "Hábito removido.",
        deleteLabel: (name: string) => `Excluir ${name}`,
        habitStats: (
          currentStreak: number,
          completionsThisWeek: number,
          frequencyPerWeek: number,
        ) => [
          `${currentStreak} dias de sequência`,
          `${completionsThisWeek} conclusões nesta semana`,
          `${frequencyPerWeek} dias alvo / semana`,
        ],
      },
    },
    fitness: {
      badge: "Treino",
      title: "Execute treino sem perder o registro.",
      description:
        "Pesquise o catálogo, monte um plano, execute e mantenha o trabalho concluído rastreável.",
      initialLoadError:
        "Os dados de treino ainda não puderam ser carregados. Verifique sua conexão e tente pesquisar novamente.",
      fallbackError: "Algo deu errado. Tente de novo.",
      planCreated: "Plano de treino criado. Ele já está pronto para execução real.",
      exerciseAdded: "Exercício adicionado. O plano está ganhando forma.",
      exerciseRemoving: "Removendo exercício...",
      exerciseRemoved: "Exercício removido do treino.",
      workoutLogged: "Treino registrado. O registro ficou fechado.",
      addExerciseBeforeStarting:
        "Adicione pelo menos um exercício antes de iniciar este treino.",
      createPlanFirst:
        "Crie um plano de treino e selecione um exercício primeiro.",
      addExerciseBeforeLogging:
        "Adicione pelo menos um exercício antes de registrar este treino.",
      noExercisesCompleted:
        "Marque pelo menos um exercício como concluído antes de registrar este treino.",
      defaults: {
        planName: "Treino de pernas",
        planDescription:
          "Um plano focado criado a partir do catálogo de exercícios.",
      },
      metrics: {
        results: "Resultados",
        plans: "Planos",
        inPlan: "No plano",
      },
      catalog: {
        title: "Catálogo de exercícios",
        description:
          "Escolha um exercício para ver o movimento e adicionar ao seu plano.",
        searchAria: "Pesquisar exercícios",
        searchPlaceholder: "supino, agachamento, remada",
        searchButton: "Pesquisar",
        credit: "Animações de Laurent Wu, adaptadas:",
        showMore: "Mostrar mais",
        showing: (visible: number, total: number) =>
          `Mostrando ${visible} de ${total}`,
        loading: "Carregando exercícios...",
        noResults:
          "Nenhum exercício ainda. Tente uma busca mais ampla como agachamento ou supino.",
        equipment: (value: string) => `Equipamento: ${value}`,
      },
      inspector: {
        category: "Categoria",
        categoryFallback: "Movimento do catálogo",
        contextDescription: (bodyPart: string, target: string, equipment: string) =>
          `Movimento de ${bodyPart.toLowerCase()} com foco em ${target.toLowerCase()}, configurado aqui considerando ${equipment.toLowerCase()}.`,
        contextTitle: "Contexto do movimento",
        difficulty: "Dificuldade",
        difficultyFallback: "Não informada",
        emptyTitle: "Selecione um exercício",
        emptyDescription:
          "Escolha um resultado do catálogo para ver mídia, detalhes e ajustes do treino.",
        equipment: "Equipamento",
        executionTitle: "Passos de execução",
        metadataTitle: "Metadados do exercício",
        selected: "Selecionado",
        loadingDetails: "Carregando detalhes",
        muscleGroupsTitle: "Grupos musculares",
        setupTitle: "Ajustes do treino",
        formNotes: "Notas de execução",
        sets: "Séries",
        reps: "Repetições",
        restSeconds: "Descanso (s)",
        notes: "Notas",
        notesPlaceholder: "Tempo, amplitude, aquecimento ou dica técnica",
        addToWorkout: "Adicionar ao treino",
        alsoUses: (muscles: string) => `Também usa ${muscles}.`,
        decrease: (label: string) => `Diminuir ${label}`,
        increase: (label: string) => `Aumentar ${label}`,
      },
      plan: {
        count: (value: number) => `${value} ${value === 1 ? "exercício" : "exercícios"}`,
        setsOfReps: (sets: number, reps: number) => `${sets} ${sets === 1 ? "série" : "séries"} de ${reps}`,
        newPlan: "Novo plano",
        remove: (name: string) => `Remover ${name}`,
      },
      builder: {
        title: "Montador de treino",
        description: "Crie um plano e adicione exercícios do catálogo.",
        planName: "Nome do plano",
        planDescription: "Descrição",
        savePlan: "Salvar plano de treino",
        noWorkout: "Nenhum treino ainda",
        noWorkoutDescription:
          "Crie um plano inicial, adicione um exercício e o treino poderá virar uma sessão ativa.",
        emptyPlan:
          "Pesquise o catálogo e adicione o primeiro exercício. Séries, reps, descanso e notas ficam ligados ao plano.",
        progressCompleted: (completed: number, total: number) =>
          `${completed}/${total} concluídos`,
        progressRemaining: (remaining: number) => `${remaining} restantes`,
        markComplete: "Concluído",
        markPending: "Pendente",
        sets: "Séries",
        reps: "Reps",
        rest: "Descanso",
        weight: "Carga",
        weightUnit: "kg",
        notes: "Notas",
        finishSessionBeforeEditing:
          "Finalize ou cancele o treino ativo antes de alterar este plano.",
      },
      session: {
        activeTitle: (name: string) => `Treino ativo: ${name}`,
        inProgress: "Em andamento",
        started:
          "Treino iniciado. O progresso agora fica com você durante a execução.",
        startedAt: (value: string) => `Iniciado: ${value}`,
        startAction: "Iniciar treino",
        startFirst:
          "Inicie um treino para acompanhar o progresso exercício por exercício.",
        resumeHint:
          "Inicie o treino para salvar o progresso conforme conclui cada exercício. Você pode sair e retomar depois.",
        resumeReady: "Já existe um treino em andamento. Retome abaixo.",
        exerciseCompleted: "Exercício concluído.",
        exerciseReset: "Exercício reaberto.",
        exerciseUpdated: "Ajustes do exercício salvos.",
        finishAction: "Finalizar treino",
        finished: "Treino finalizado. A sessão agora faz parte do seu registro.",
        cancelAction: "Cancelar treino",
        cancelled: "Treino cancelado.",
        liveLabel: "Sessão ativa",
        savingExercise: "Salvando ajustes do exercício...",
      },
      runner: {
        adjust: "Ajustar séries e descanso",
        completed: "Concluído",
        decimal: ",",
        exercisesDone: (done: number, total: number) => `${done} de ${total} exercícios`,
        finishSet: (set: number) => `Concluir série ${set}`,
        howTo: "Como fazer",
        lastTime: (sets: number, reps: number, weight: number | null) =>
          `Última vez: ${sets} x ${reps}${weight ? ` com ${String(weight).replace(".", ",")} kg` : ""}`,
        position: (current: number, total: number) => `${current} de ${total}`,
        rest: "Descanso",
        set: (set: number) => `Série ${set}`,
        setsProgress: (done: number, total: number) => `${done} de ${total} séries`,
        skip: "Pular",
      },
      logs: {
        title: "Logs de treino",
        description:
          "Registre planos concluídos sem alterar o modelo do treino.",
        detailCta: "Ver detalhes",
        empty: "Treinos concluídos aparecerão aqui.",
        emptyHint:
          "Inicie um treino, marque pelo menos um exercício como concluído e finalize para criar o primeiro registro.",
        completedAt: (value: string) => `Concluído: ${value}`,
        completedStatus: "Concluído",
        exerciseCount: (value: number) => `${value} exercícios registrados`,
        progress: (completed: number, total: number) =>
          `${completed}/${total} concluídos`,
        skippedStatus: "Pulou",
        skippedCount: (value: number) => `${value} pulados`,
        summaryLabel: "Resumo dos exercícios",
      },
      history: {
        backToFitness: "Voltar para Treino",
        emptyExercises:
          "Nenhum exercício registrado foi salvo para este treino.",
        notFoundDescription:
          "Esse log de treino não foi encontrado ou não está disponível para esta conta.",
        notFoundTitle: "Treino não encontrado",
      },
      detail: {
        completedBadge: "Treino concluído",
        completionRatio: (completed: number, total: number) =>
          `${completed}/${total} concluídos`,
        completedLabel: "Concluídos",
        duration: (minutes: number) => `${minutes} min`,
        exerciseSummary: "Exercícios registrados",
        notes: "Notas",
        skippedLabel: "Pulados",
        startedFrom: (name: string) => `Plano de origem: ${name}`,
      },
    },
  },
};

function formatDashboardDuration(totalSeconds: number) {
  if (totalSeconds <= 0) {
    return "0m";
  }

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  return `${minutes}m`;
}

const formatDuration = formatDashboardDuration;
