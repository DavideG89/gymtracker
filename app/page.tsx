"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useLiveQuery } from "dexie-react-hooks"
import { db } from "@/lib/db"
import { useWorkoutStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Play, Edit, Dumbbell, ListOrdered, History, Clock, Calendar } from "lucide-react"
import { calculateRoutineDuration } from "@/lib/utils"
import Link from "next/link"

export default function HomePage() {
  const router = useRouter()
  const routines = useLiveQuery(() => db.routines.toArray())
  const exercises = useLiveQuery(() => db.exercises.toArray())
  const sessions = useLiveQuery(() => db.sessions.orderBy("startedAt").reverse().limit(1).toArray())
  const { currentRoutineId, setCurrentRoutine, lastWorkoutDate, lastWorkoutName } = useWorkoutStore()

  const [selectedRoutineId, setSelectedRoutineId] = useState<number | null>(currentRoutineId)

  const selectedRoutine = routines?.find((r) => r.id === selectedRoutineId)
  const lastSession = sessions?.[0]

  const handleStartWorkout = () => {
    if (!selectedRoutineId) {
      alert("Seleziona una routine per iniziare")
      return
    }
    setCurrentRoutine(selectedRoutineId)
    router.push(`/player/${selectedRoutineId}`)
  }

  const handleResetData = async () => {
    if (confirm("Sei sicuro di voler eliminare tutti i dati? Questa azione non può essere annullata.")) {
      await db.sessions.clear()
      await db.routines.clear()
      await db.exercises.clear()
      window.location.reload()
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffDays === 0) return "Oggi"
    if (diffDays === 1) return "Ieri"
    if (diffDays < 7) return `${diffDays} giorni fa`
    return date.toLocaleDateString("it-IT", { day: "numeric", month: "short" })
  }

  return (
    <div className="min-h-screen bg-[#1C1C1E] text-white">
      <div className="safe-top mx-auto max-w-4xl px-3 pb-28 pt-6 sm:px-6">
        {/* Header */}
        <div className="mb-8 space-y-2">
          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">GymTracker</h1>
          <p className="text-base text-gray-300 sm:text-lg">Il tuo allenamento, sempre con te</p>
        </div>

        {/* Last Workout */}
        <Card className="mb-6 border-gray-700 bg-[#2C2C2E] p-4 sm:p-5">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0A84FF]/20 sm:h-12 sm:w-12">
              <Calendar className="h-5 w-5 text-[#0A84FF] sm:h-6 sm:w-6" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <p className="text-xs uppercase tracking-wide text-gray-400">Ultimo allenamento</p>
              <p className="text-base font-semibold sm:text-lg">
                {lastWorkoutDate ? `${lastWorkoutName} - ${formatDate(lastWorkoutDate)}` : "Nessun allenamento"}
              </p>
            </div>
          </div>
        </Card>

        {/* Routine Selection */}
        <div className="mb-6">
          <h2 className="mb-4 text-2xl font-bold">Seleziona Routine</h2>
          {!routines || routines.length === 0 ? (
            <Card className="border-dashed border-gray-600 bg-[#2C2C2E] p-8 text-center">
              <ListOrdered className="mx-auto mb-4 h-12 w-12 text-gray-500" aria-hidden="true" />
              <p className="mb-4 text-gray-300">Nessuna routine disponibile</p>
              <Button onClick={() => router.push("/routines")} className="bg-[#0A84FF] hover:bg-[#0A84FF]/90">
                Crea la tua prima routine
              </Button>
            </Card>
          ) : (
            <div className="space-y-3">
              {routines.map((routine) => {
                const isSelected = selectedRoutineId === routine.id
                const duration = exercises ? calculateRoutineDuration(routine.items, exercises) : 0

                return (
                  <button
                    key={routine.id}
                    onClick={() => setSelectedRoutineId(routine.id!)}
                    className={`w-full rounded-2xl border-2 p-4 text-left transition-all ${
                      isSelected
                        ? "border-[#0A84FF] bg-[#0A84FF]/10"
                        : "border-gray-700 bg-[#2C2C2E] hover:border-gray-600"
                    }`}
                    aria-pressed={isSelected}
                    aria-label={`Seleziona routine ${routine.name}`}
                  >
                    <div className="mb-3 flex items-start justify-between gap-4">
                      <div>
                        <h3 className="mb-1 text-lg font-bold sm:text-xl">{routine.name}</h3>
                        <div className="flex flex-wrap gap-2 text-sm">
                          <Badge variant="secondary" className="bg-gray-700 text-white">
                            {routine.items.length} esercizi
                          </Badge>
                          <Badge variant="secondary" className="flex items-center gap-1 bg-gray-700 text-white">
                            <Clock className="h-3 w-3" aria-hidden="true" />~{duration} min
                          </Badge>
                        </div>
                      </div>
                      {isSelected && (
                        <div
                          className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0A84FF]"
                          aria-hidden="true"
                        >
                          <div className="h-2 w-2 rounded-full bg-white" />
                        </div>
                      )}
                    </div>

                    {/* Exercise Preview */}
                    <div className="space-y-1">
                      {routine.items.slice(0, 3).map((item, index) => {
                        const exercise = exercises?.find((ex) => ex.id === item.exerciseId)
                        if (!exercise) return null

                        return (
                          <div key={index} className="flex items-center gap-2 text-sm text-gray-300">
                            <span className="text-[#0A84FF]" aria-hidden="true">
                              •
                            </span>
                            <span>{exercise.name}</span>
                            <span className="text-gray-400">
                              {exercise.unit === "kgxreps"
                                ? `${item.scheme.sets}×${item.scheme.reps}`
                                : `${item.scheme.sets}×${item.scheme.timeSec}s`}
                            </span>
                          </div>
                        )
                      })}
                      {routine.items.length > 3 && (
                        <p className="text-sm text-gray-400">+{routine.items.length - 3} altri esercizi</p>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        {selectedRoutine && (
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:gap-3">
            <Button
              onClick={handleStartWorkout}
              className="w-full flex-1 bg-[#34C759] py-5 text-base font-semibold hover:bg-[#34C759]/90 sm:py-6 sm:text-lg"
            >
              <Play className="mr-2 h-5 w-5" aria-hidden="true" />
              Avvia Allenamento
            </Button>
            <Button
              onClick={() => router.push("/routines")}
              variant="outline"
              className="h-12 w-full border-gray-700 bg-transparent sm:h-auto sm:w-14 sm:py-6"
              aria-label="Modifica routine"
            >
              <Edit className="h-5 w-5" aria-hidden="true" />
            </Button>
          </div>
        )}

        {/* Quick Links */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Link href="/exercises">
            <Card className="border-gray-700 bg-[#2C2C2E] p-5 transition-all hover:border-gray-600">
              <Dumbbell className="mb-3 h-8 w-8 text-[#0A84FF]" aria-hidden="true" />
              <h3 className="mb-1 font-semibold">Esercizi</h3>
              <p className="text-sm text-gray-300">Gestisci libreria</p>
            </Card>
          </Link>

          <Link href="/routines">
            <Card className="border-gray-700 bg-[#2C2C2E] p-5 transition-all hover:border-gray-600">
              <ListOrdered className="mb-3 h-8 w-8 text-[#0A84FF]" aria-hidden="true" />
              <h3 className="mb-1 font-semibold">Routine</h3>
              <p className="text-sm text-gray-300">Crea programmi</p>
            </Card>
          </Link>

          <Link href="/history">
            <Card className="border-gray-700 bg-[#2C2C2E] p-5 transition-all hover:border-gray-600">
              <History className="mb-3 h-8 w-8 text-[#0A84FF]" aria-hidden="true" />
              <h3 className="mb-1 font-semibold">Cronologia</h3>
              <p className="text-sm text-gray-300">Vedi progressi</p>
            </Card>
          </Link>
        </div>

        {/* Debug/Reset Button */}
        <div className="mt-8">
          <Button
            onClick={handleResetData}
            variant="outline"
            className="w-full border-red-900 bg-transparent text-red-500 hover:bg-red-500/10"
          >
            Reset Allenamenti
          </Button>
        </div>
      </div>
    </div>
  )
}
