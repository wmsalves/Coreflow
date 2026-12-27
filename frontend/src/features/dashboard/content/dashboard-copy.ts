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
      today: "Today",
      areas: { habits: "Habits", focus: "Focus", workout: "Workout" },
      open: { habits: "Open habits", focus: "Open focus", workout: "Open workouts" },
      doneOfTotal: (done: number, total: number) => `${done} of ${total}`,
      next: {
        start: "To begin",
        firstHabit: "Create your first habit",
        resume: "Continue",
        check: "Check in today",
        upNext: "Up next",
        ready: "Ready when you are",
        trainTitle: "Train",
        allDone: "All done",
        allDoneTitle: "Your day is complete",
        habitsLeft: (count: number) => (count === 1 ? "1 habit left" : `${count} habits left`),
        exercises: (done: number, total: number) => `${done} of ${total} exercises`,
        focused: (seconds: number) => `${formatDuration(seconds)} focused today`,
        plans: (count: number) => (count === 1 ? "1 plan saved" : `${count} plans saved`),
      },
      actions: {
        createHabit: "Create habit",
        resumeFocus: "Resume focus",
        startFocus: "Start focus",
        resumeWorkout: "Resume workout",
        openWorkout: "Open workouts",
        openHabits: "Open habits",
      },
      habits: {
        doneToday: "done today",
        left: (count: number) => (count === 1 ? "1 left today" : `${count} left today`),
        more: (count: number) => `and ${count} more`,
        complete: "All checked today",
        empty: "One small action a day",
      },
      focus: {
        today: (week: number) => `today, ${formatDuration(week)} this week`,
        next: (title: string) => `Next: ${title}`,
        nextDue: (date: string | null) => (date ? `next, due ${date}` : "next, due today"),
        empty: "Plan your first session",
        none: "No session planned",
        running: (title: string) => `In progress: ${title}`,
        inProgress: "in progress",
        doneSessions: (count: number) => (count === 1 ? "1 session done today" : `${count} sessions done today`),
      },
      workout: {
        active: "exercises in progress",
        latest: "exercises in the last workout",
        today: "exercises done today",
        inProgress: "Workout in progress",
        last: (name: string | null) => (name ? `Last: ${name}` : "Last workout"),
        ready: "Plan ready to run",
        empty: "Build a plan",
      },
    },
    habits: {
      title: "Habits",
      doneToday: "done today",
      doneOfTotal: (done: number, total: number) => `${done} of ${total}`,
      bestStreak: "best streak",
      days: (count: number) => `${count} ${count === 1 ? "day" : "days"}`,
      week: (done: number, goal: number) => `${done} of ${goal} this week`,
      streak: (count: number) =>
        count === 1 ? "1 day in a row" : `${count} days in a row`,
      currentStreak: "current streak",
      weeklyGoal: "weekly goal",
      newHabit: "New habit",
      emptyHint: "Start with something small: each day you check in fills one loop.",
      markToday: (name: string) => `Mark today: ${name}`,
      markTodayShort: "Mark today",
      undoToday: "Undo today",
      saveFailed: "Not saved. Check your connection or reload the page.",
      remove: "Delete",
      removeTitle: (name: string) => `Delete "${name}"?`,
      removeDescription: "The habit and its history are removed for good.",
      cancel: "Cancel",
      form: {
        name: "Name",
        namePlaceholder: "Read for 20 minutes",
        descriptionLabel: "Description (optional)",
        descriptionPlaceholder: "One lesson a day",
        targetDays: "Days per week",
        perWeek: "a week",
        pending: "Creating...",
        submit: "Save habit",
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
      today: "Hoje",
      areas: { habits: "Hábitos", focus: "Foco", workout: "Treino" },
      open: { habits: "Abrir hábitos", focus: "Abrir foco", workout: "Abrir treino" },
      doneOfTotal: (done: number, total: number) => `${done} de ${total}`,
      next: {
        start: "Para começar",
        firstHabit: "Crie seu primeiro hábito",
        resume: "Continuar",
        check: "Marcar hoje",
        upNext: "A seguir",
        ready: "Quando quiser",
        trainTitle: "Treinar",
        allDone: "Tudo certo",
        allDoneTitle: "Seu dia está completo",
        habitsLeft: (count: number) => (count === 1 ? "Falta 1 hábito" : `Faltam ${count} hábitos`),
        exercises: (done: number, total: number) => `${done} de ${total} exercícios`,
        focused: (seconds: number) => `${formatDuration(seconds)} de foco hoje`,
        plans: (count: number) => (count === 1 ? "1 plano salvo" : `${count} planos salvos`),
      },
      actions: {
        createHabit: "Criar hábito",
        resumeFocus: "Retomar foco",
        startFocus: "Iniciar foco",
        resumeWorkout: "Retomar treino",
        openWorkout: "Abrir treino",
        openHabits: "Abrir hábitos",
      },
      habits: {
        doneToday: "feitos hoje",
        left: (count: number) => (count === 1 ? "Falta 1 hoje" : `Faltam ${count} hoje`),
        more: (count: number) => `e mais ${count}`,
        complete: "Tudo marcado hoje",
        empty: "Uma ação pequena por dia",
      },
      focus: {
        today: (week: number) => `hoje, ${formatDuration(week)} na semana`,
        next: (title: string) => `Próxima: ${title}`,
        nextDue: (date: string | null) => (date ? `próxima, para ${date}` : "próxima, para hoje"),
        empty: "Planeje a primeira sessão",
        none: "Nenhuma sessão planejada",
        running: (title: string) => `Em andamento: ${title}`,
        inProgress: "em andamento",
        doneSessions: (count: number) => (count === 1 ? "1 sessão concluída hoje" : `${count} sessões concluídas hoje`),
      },
      workout: {
        active: "exercícios em andamento",
        latest: "exercícios no último treino",
        today: "exercícios feitos hoje",
        inProgress: "Treino em andamento",
        last: (name: string | null) => (name ? `Último: ${name}` : "Último treino"),
        ready: "Plano pronto para treinar",
        empty: "Monte um plano",
      },
    },
    habits: {
      title: "Hábitos",
      doneToday: "feitos hoje",
      doneOfTotal: (done: number, total: number) => `${done} de ${total}`,
      bestStreak: "melhor sequência",
      days: (count: number) => `${count} ${count === 1 ? "dia" : "dias"}`,
      week: (done: number, goal: number) => `${done} de ${goal} na semana`,
      streak: (count: number) =>
        count === 1 ? "1 dia seguido" : `${count} dias seguidos`,
      currentStreak: "sequência atual",
      weeklyGoal: "meta por semana",
      newHabit: "Novo hábito",
      emptyHint: "Comece com algo pequeno: cada dia marcado enche uma volta.",
      markToday: (name: string) => `Marcar hoje: ${name}`,
      markTodayShort: "Marcar hoje",
      undoToday: "Desfazer hoje",
      saveFailed: "Não salvou. Confira a internet ou recarregue a página.",
      remove: "Excluir",
      removeTitle: (name: string) => `Excluir "${name}"?`,
      removeDescription: "O hábito e o histórico dele são apagados de vez.",
      cancel: "Cancelar",
      form: {
        name: "Nome",
        namePlaceholder: "Ler por 20 minutos",
        descriptionLabel: "Descrição (opcional)",
        descriptionPlaceholder: "Uma lição por dia",
        targetDays: "Dias por semana",
        perWeek: "na semana",
        pending: "Criando...",
        submit: "Salvar hábito",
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
