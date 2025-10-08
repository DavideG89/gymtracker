import { create } from "zustand"
import { persist } from "zustand/middleware"

// Player states
export type PlayerState = "IDLE" | "WORK" | "REST" | "COMPLETE"

interface WorkoutState {
  currentRoutineId: number | null
  currentExerciseIndex: number
  currentSet: number
  playerState: PlayerState
  timerSeconds: number
  isTimerRunning: boolean
  sessionStartedAt: string | null
  lastWorkoutDate: string | null
  lastWorkoutName: string | null
}

interface WorkoutActions {
  setCurrentRoutine: (routineId: number | null) => void
  startWorkout: () => void
  nextSet: () => void
  skipExercise: () => void
  completeWorkout: () => void
  resetWorkout: () => void
  setPlayerState: (state: PlayerState) => void
  setTimerSeconds: (seconds: number) => void
  setTimerRunning: (running: boolean) => void
  tickTimer: () => void
  setLastWorkout: (date: string, name: string) => void
  setSessionStartedAt: (date: string | null) => void
}

interface PreferencesState {
  theme: "light" | "dark" | "system"
  weightUnit: "kg" | "lb"
  timeFormat: "sec" | "min"
  autoAdvance: boolean
  soundsEnabled: boolean
  hapticsEnabled: boolean
  nickname: string
  goal: "strength" | "hypertrophy" | "cardio" | "mobility"
  daysPerWeek: number
}

interface PreferencesActions {
  setTheme: (theme: "light" | "dark" | "system") => void
  setWeightUnit: (unit: "kg" | "lb") => void
  setTimeFormat: (format: "sec" | "min") => void
  setAutoAdvance: (enabled: boolean) => void
  setSoundsEnabled: (enabled: boolean) => void
  setHapticsEnabled: (enabled: boolean) => void
  setNickname: (nickname: string) => void
  setGoal: (goal: "strength" | "hypertrophy" | "cardio" | "mobility") => void
  setDaysPerWeek: (days: number) => void
}

export const useWorkoutStore = create<WorkoutState & WorkoutActions>()(
  persist(
    (set, get) => ({
      // Initial state
      currentRoutineId: null,
      currentExerciseIndex: 0,
      currentSet: 1,
      playerState: "IDLE",
      timerSeconds: 0,
      isTimerRunning: false,
      sessionStartedAt: null,
      lastWorkoutDate: null,
      lastWorkoutName: null,

      // Actions
      setCurrentRoutine: (routineId) => set({ currentRoutineId: routineId }),

      startWorkout: () =>
        set({
          playerState: "WORK",
          currentExerciseIndex: 0,
          currentSet: 1,
          timerSeconds: 0,
          isTimerRunning: false,
          sessionStartedAt: new Date().toISOString(),
        }),

      nextSet: () => {
        const state = get()
        set({
          currentSet: state.currentSet + 1,
          playerState: "WORK",
          timerSeconds: 0,
          isTimerRunning: false,
        })
      },

      skipExercise: () => {
        const state = get()
        set({
          currentExerciseIndex: state.currentExerciseIndex + 1,
          currentSet: 1,
          playerState: "WORK",
          timerSeconds: 0,
          isTimerRunning: false,
        })
      },

      completeWorkout: () =>
        set({
          playerState: "COMPLETE",
          isTimerRunning: false,
        }),

      resetWorkout: () =>
        set({
          currentExerciseIndex: 0,
          currentSet: 1,
          playerState: "IDLE",
          timerSeconds: 0,
          isTimerRunning: false,
          sessionStartedAt: null,
        }),

      setPlayerState: (state) => set({ playerState: state }),

      setTimerSeconds: (seconds) => set({ timerSeconds: seconds }),

      setTimerRunning: (running) => set({ isTimerRunning: running }),

      tickTimer: () => {
        const state = get()
        if (state.isTimerRunning && state.timerSeconds > 0) {
          set({ timerSeconds: state.timerSeconds - 1 })
        }
      },

      setLastWorkout: (date, name) =>
        set({
          lastWorkoutDate: date,
          lastWorkoutName: name,
        }),

      setSessionStartedAt: (date) => set({ sessionStartedAt: date }),
    }),
    {
      name: "workout-storage",
      partialize: (state) => ({
        currentRoutineId: state.currentRoutineId,
        currentExerciseIndex: state.currentExerciseIndex,
        currentSet: state.currentSet,
        playerState: state.playerState,
        timerSeconds: state.timerSeconds,
        sessionStartedAt: state.sessionStartedAt,
        lastWorkoutDate: state.lastWorkoutDate,
        lastWorkoutName: state.lastWorkoutName,
      }),
    },
  ),
)

export const usePreferencesStore = create<PreferencesState & PreferencesActions>()(
  persist(
    (set) => ({
      // Initial state
      theme: "system",
      weightUnit: "kg",
      timeFormat: "sec",
      autoAdvance: true,
      soundsEnabled: true,
      hapticsEnabled: true,
      nickname: "",
      goal: "hypertrophy",
      daysPerWeek: 4,

      // Actions
      setTheme: (theme) => set({ theme }),
      setWeightUnit: (unit) => set({ weightUnit: unit }),
      setTimeFormat: (format) => set({ timeFormat: format }),
      setAutoAdvance: (enabled) => set({ autoAdvance: enabled }),
      setSoundsEnabled: (enabled) => set({ soundsEnabled: enabled }),
      setHapticsEnabled: (enabled) => set({ hapticsEnabled: enabled }),
      setNickname: (nickname) => set({ nickname }),
      setGoal: (goal) => set({ goal }),
      setDaysPerWeek: (days) => set({ daysPerWeek: days }),
    }),
    {
      name: "preferences-storage",
    },
  ),
)
