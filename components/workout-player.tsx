"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Play, Pause, SkipForward, CheckCircle2, X } from "lucide-react"
import { db, type Routine, type Exercise } from "@/lib/db"
import { useWorkoutStore } from "@/lib/store"
import { formatTime } from "@/lib/utils"

interface WorkoutPlayerProps {
  routine: Routine
  exercises: Exercise[]
}

export function WorkoutPlayer({ routine, exercises }: WorkoutPlayerProps) {
  const router = useRouter()
  const {
    currentExerciseIndex,
    currentSet,
    playerState,
    timerSeconds,
    isTimerRunning,
    setPlayerState,
    setTimerSeconds,
    setTimerRunning,
    tickTimer,
    nextSet,
    skipExercise,
    completeWorkout,
    resetWorkout,
    setLastWorkout,
  } = useWorkoutStore()

  const [wakeLock, setWakeLock] = useState<WakeLockSentinel | null>(null)
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null)

  const currentItem = routine.items[currentExerciseIndex]
  const currentExercise = currentItem ? exercises.find((ex) => ex.id === currentItem.exerciseId) : null

  const totalSets = routine.items.reduce((sum, item) => sum + item.scheme.sets, 0)
  const completedSets =
    routine.items.slice(0, currentExerciseIndex).reduce((sum, item) => sum + item.scheme.sets, 0) + (currentSet - 1)
  const progressPercentage = (completedSets / totalSets) * 100

  // Wake Lock
  useEffect(() => {
    const requestWakeLock = async () => {
      try {
        if ("wakeLock" in navigator) {
          const lock = await navigator.wakeLock.request("screen")
          setWakeLock(lock)
          console.log("[v0] Wake Lock attivato")
        }
      } catch (err) {
        console.log("[v0] Wake Lock non supportato o negato:", err)
      }
    }

    requestWakeLock()

    return () => {
      if (wakeLock) {
        wakeLock.release()
        console.log("[v0] Wake Lock rilasciato")
      }
    }
  }, [])

  // Timer logic
  useEffect(() => {
    if (isTimerRunning) {
      timerIntervalRef.current = setInterval(() => {
        tickTimer()
      }, 1000)
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current)
      }
    }

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current)
      }
    }
  }, [isTimerRunning, tickTimer])

  // Auto-advance when timer reaches 0
  useEffect(() => {
    if (timerSeconds === 0 && isTimerRunning) {
      setTimerRunning(false)

      if (playerState === "WORK" && currentExercise?.unit === "time") {
        // Time-based exercise completed, move to rest or next
        handleDone()
      } else if (playerState === "REST") {
        // Rest completed, move to next set or exercise
        advanceToNext()
      }
    }
  }, [timerSeconds, isTimerRunning, playerState])

  const handleStartPause = () => {
    if (playerState === "IDLE") {
      setPlayerState("WORK")
      if (currentExercise?.unit === "time") {
        setTimerSeconds(currentItem.scheme.timeSec || 0)
        setTimerRunning(true)
      }
    } else {
      setTimerRunning(!isTimerRunning)
    }
  }

  const handleDone = () => {
    try { navigator.vibrate?.(20); } catch {}
    // Haptic feedback
    if (navigator.vibrate) {
      navigator.vibrate(20)
    }

    if (!currentItem) return

    // Check if there are more sets
    if (currentSet < currentItem.scheme.sets) {
      // Move to rest
      if (currentItem.scheme.restSec > 0) {
        setPlayerState("REST")
        setTimerSeconds(currentItem.scheme.restSec)
        setTimerRunning(true)
      } else {
        // No rest, go directly to next set
        nextSet()
      }
    } else {
      // Move to next exercise or complete
      advanceToNext()
    }
  }

  const advanceToNext = () => {
    if (currentExerciseIndex < routine.items.length - 1) {
      skipExercise()
    } else {
      // Workout complete
      handleComplete()
    }
  }

  const handleSkip = () => {
    if (currentExerciseIndex < routine.items.length - 1) {
      skipExercise()
      setTimerRunning(false)
    } else {
      handleComplete()
    }
  }

  const handleComplete = async () => {
    completeWorkout()
    setTimerRunning(false)

    // Save session
    await db.sessions.add({
      routineId: routine.id!,
      routineName: routine.name,
      startedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      totalSets: totalSets,
    })

    setLastWorkout(new Date().toISOString(), routine.name)
  }

  const handleExit = () => {
    if (confirm("Sei sicuro di voler uscire dall'allenamento?")) {
      resetWorkout()
      router.push("/")
    }
  }

  if (playerState === "COMPLETE") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#1C1C1E] px-4 text-white">
        <Card className="w-full max-w-md border-gray-700 bg-[#2C2C2E] p-8 text-center">
          <div className="mb-6">
            <CheckCircle2 className="mx-auto h-20 w-20 text-[#34C759]" aria-hidden="true" />
          </div>
          <h2 className="mb-2 text-3xl font-bold">Allenamento Completato</h2>
          <p className="mb-6 text-gray-300">Ottimo lavoro! Hai completato {totalSets} serie.</p>
          <Button
            onClick={() => {
              resetWorkout()
              router.push("/")
            }}
            className="w-full bg-[#0A84FF] hover:bg-[#0A84FF]/90"
          >
            Torna alla Home
          </Button>
        </Card>
      </div>
    )
  }

  if (!currentExercise || !currentItem) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#1C1C1E] text-white">
        <p>Errore: esercizio non trovato</p>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#1C1C1E] text-white">
      {/* Header */}
      <div className="safe-top border-b border-gray-800 bg-[#2C2C2E] px-3 py-4 sm:px-4">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold sm:text-xl">{routine.name}</h1>
            <p className="text-xs text-gray-300 sm:text-sm">
              Esercizio {currentExerciseIndex + 1} di {routine.items.length}
            </p>
          </div>
          <Button
            size="icon"
            variant="ghost"
            onClick={handleExit}
            className="h-10 w-10 text-gray-300 hover:text-white sm:h-11 sm:w-11"
            aria-label="Esci dall'allenamento"
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="border-b border-gray-800 bg-[#2C2C2E] px-3 py-3 sm:px-4">
        <div className="mx-auto max-w-2xl">
          <div className="mb-2 flex items-center justify-between text-xs text-gray-300 sm:text-sm">
            <span className="text-gray-300">Progresso</span>
            <span className="font-semibold text-[#0A84FF]">
              {completedSets} / {totalSets} serie
            </span>
          </div>
          <Progress
            value={progressPercentage}
            className="h-2"
            aria-label={`Progresso allenamento: ${Math.round(progressPercentage)}%`}
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 px-3 py-6 sm:px-4 sm:py-8">
        <div className="mx-auto max-w-2xl space-y-6">
          {/* Exercise Info */}
          <div className="text-center">
            <h2 className="mb-2 text-2xl font-bold tracking-tight sm:text-4xl">{currentExercise.name}</h2>
            <div className="flex items-center justify-center gap-2">
              <Badge variant="secondary" className="bg-[#0A84FF] text-white">
                {currentExercise.muscleGroup}
              </Badge>
              <Badge variant="secondary" className="bg-gray-700 text-white">
                Serie {currentSet} / {currentItem.scheme.sets}
              </Badge>
            </div>
          </div>

          {/* Timer or Stats */}
          <Card className="border-gray-700 bg-[#2C2C2E] p-6 sm:p-8">
            {playerState === "REST" ? (
              <div className="text-center">
                <p className="mb-2 text-sm uppercase tracking-wide text-gray-400">Recupero</p>
                <div className="mb-4 text-5xl font-bold text-[#FF9500] sm:text-6xl" aria-live="polite" aria-atomic="true">
                  {formatTime(timerSeconds)}
                </div>
                <p className="text-sm text-gray-300">Preparati per la prossima serie</p>
              </div>
            ) : currentExercise.unit === "time" && playerState === "WORK" ? (
              <div className="text-center">
                <p className="mb-2 text-sm uppercase tracking-wide text-gray-400">Tempo di lavoro</p>
                <div className="mb-4 text-5xl font-bold text-[#34C759] sm:text-6xl" aria-live="polite" aria-atomic="true">
                  {formatTime(timerSeconds)}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 text-center sm:grid-cols-3 sm:gap-6">
                {currentExercise.unit === "kgxreps" ? (
                  <>
                    <div>
                      <p className="mb-1 text-sm text-gray-300">Ripetizioni</p>
                      <p className="text-3xl font-bold text-white sm:text-4xl">{currentItem.scheme.reps}</p>
                    </div>
                    {currentItem.scheme.kg !== undefined && currentItem.scheme.kg > 0 && (
                      <div>
                        <p className="mb-1 text-sm text-gray-300">Peso</p>
                        <p className="text-3xl font-bold text-white sm:text-4xl">{currentItem.scheme.kg} kg</p>
                      </div>
                    )}
                  </>
                ) : null}
                <div>
                  <p className="mb-1 text-sm text-gray-300">Recupero</p>
                  <p className="text-3xl font-bold text-white sm:text-4xl">{currentItem.scheme.restSec}s</p>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Controls */}
      <div className="sticky bottom-0 border-t border-gray-800 bg-[#2C2C2E] px-3 py-5 sm:px-4 sm:py-6">
        <div className="mx-auto flex max-w-2xl items-center justify-center gap-3 sm:gap-4">
          {/* Start/Pause (only for time-based or during rest) */}
          {(currentExercise.unit === "time" || playerState === "REST") && (
            <Button
              size="lg"
              onClick={handleStartPause}
              className="h-12 w-12 rounded-full bg-[#0A84FF] hover:bg-[#0A84FF]/90 sm:h-14 sm:w-14"
              aria-label={isTimerRunning ? "Pausa" : "Avvia timer"}
            >
              {isTimerRunning ? (
                <Pause className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Play className="h-6 w-6" aria-hidden="true" />
              )}
            </Button>
          )}

          {/* Done Button */}
          {playerState !== "REST" && (
            <Button
              size="lg"
              onClick={handleDone}
              className="flex-1 bg-[#34C759] text-base font-semibold hover:bg-[#34C759]/90 sm:text-lg"
              aria-label="Segna serie come completata"
            >
              <CheckCircle2 className="mr-2 h-5 w-5" aria-hidden="true" />
              Fatto
            </Button>
          )}

          {/* Skip Button */}
          <Button
            size="lg"
            variant="outline"
            onClick={handleSkip}
            className="h-12 w-12 border-gray-700 bg-transparent sm:h-14 sm:w-14"
            aria-label="Salta esercizio"
          >
            <SkipForward className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  )
}
