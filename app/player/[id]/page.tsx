"use client"

import { use, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useLiveQuery } from "dexie-react-hooks"
import { db } from "@/lib/db"
import { useWorkoutStore } from "@/lib/store"
import { WorkoutPlayer } from "@/components/workout-player"

export default function PlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const routine = useLiveQuery(() => db.routines.get(Number.parseInt(id)))
  const exercises = useLiveQuery(() => db.exercises.toArray())
  const { setCurrentRoutine, startWorkout } = useWorkoutStore()
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    if (routine && exercises) {
      setCurrentRoutine(routine.id!)
      startWorkout()
      setIsReady(true)
    }
  }, [routine, exercises, setCurrentRoutine, startWorkout])

  if (!routine || !exercises || !isReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#1C1C1E] text-white">
        <p>Caricamento allenamento...</p>
      </div>
    )
  }

  return <WorkoutPlayer routine={routine} exercises={exercises} />
}
