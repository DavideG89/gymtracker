"use client"

import { useLiveQuery } from "dexie-react-hooks"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Pencil, Trash2, Clock } from "lucide-react"
import { db, type Routine } from "@/lib/db"
import { calculateRoutineDuration } from "@/lib/utils"

interface RoutineCardProps {
  routine: Routine
  onEdit: () => void
  onDelete: () => void
}

export function RoutineCard({ routine, onEdit, onDelete }: RoutineCardProps) {
  const exercises = useLiveQuery(() => db.exercises.toArray())

  if (!exercises) return null

  const totalSets = routine.items.reduce((sum, item) => sum + item.scheme.sets, 0)
  const duration = calculateRoutineDuration(routine.items, exercises)

  return (
    <Card className="border-gray-700 bg-[#2C2C2E] p-5 transition-all hover:border-gray-600">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h3 className="mb-2 text-xl font-bold text-white">{routine.name}</h3>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="bg-[#0A84FF]/20 text-[#0A84FF]">
              {routine.items.length} esercizi
            </Badge>
            <Badge variant="secondary" className="bg-gray-700 text-gray-300">
              {totalSets} serie totali
            </Badge>
            <Badge variant="secondary" className="flex items-center gap-1 bg-gray-700 text-gray-300">
              <Clock className="h-3 w-3" />~{duration} min
            </Badge>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            size="icon"
            variant="ghost"
            onClick={onEdit}
            className="h-11 w-11 text-gray-300 hover:text-white"
            aria-label="Modifica routine"
          >
            <Pencil className="h-5 w-5" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={onDelete}
            className="h-11 w-11 text-gray-300 hover:text-red-500"
            aria-label="Elimina routine"
          >
            <Trash2 className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Exercise List */}
      <div className="space-y-2">
        {routine.items.map((item, index) => {
          const exercise = exercises.find((ex) => ex.id === item.exerciseId)
          if (!exercise) return null

          return (
            <div key={index} className="flex items-center gap-3 rounded-lg bg-[#1C1C1E] p-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0A84FF]/20 text-sm font-semibold text-[#0A84FF]">
                {index + 1}
              </div>
              <div className="flex-1">
                <p className="font-medium text-white">{exercise.name}</p>
                <div className="flex flex-wrap gap-2 text-xs text-gray-300">
                  {exercise.unit === "kgxreps" ? (
                    <>
                      <span>
                        {item.scheme.sets} × {item.scheme.reps} reps
                      </span>
                      {item.scheme.kg !== undefined && item.scheme.kg > 0 && <span>• {item.scheme.kg} kg</span>}
                    </>
                  ) : (
                    <span>
                      {item.scheme.sets} × {item.scheme.timeSec}s
                    </span>
                  )}
                  <span>• Rest {item.scheme.restSec}s</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
