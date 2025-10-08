"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Pencil, Trash2, Clock, Weight } from "lucide-react"
import type { Exercise } from "@/lib/db"

interface ExerciseCardProps {
  exercise: Exercise
  onEdit: () => void
  onDelete: () => void
  showActions?: boolean
}

export function ExerciseCard({ exercise, onEdit, onDelete, showActions = true }: ExerciseCardProps) {
  const { name, muscleGroup, unit, defaults } = exercise

  return (
    <Card className="border-gray-700 bg-[#2C2C2E] p-4 transition-all hover:border-gray-600 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <h3 className="mb-2 text-lg font-semibold text-white sm:text-xl">{name}</h3>
          <Badge variant="secondary" className="mb-3 bg-[#0A84FF] text-white hover:bg-[#0A84FF]/90">
            {muscleGroup}
          </Badge>

          <div className="flex flex-wrap gap-2 text-sm text-gray-300 sm:text-base">
            {unit === "kgxreps" ? (
              <>
                <div className="flex items-center gap-1">
                  <Weight className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {defaults.sets} × {defaults.reps} reps
                  </span>
                </div>
                {defaults.kg !== undefined && defaults.kg > 0 && (
                  <div className="flex items-center gap-1">
                    <span>• {defaults.kg} kg</span>
                  </div>
                )}
              </>
            ) : (
              <div className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {defaults.sets} × {defaults.timeSec}s
                </span>
              </div>
            )}
            <div className="flex items-center gap-1">
              <span>• Rest: {defaults.restSec}s</span>
            </div>
          </div>
        </div>

        {showActions && (
          <div className="flex gap-1 sm:gap-2">
            <Button
              size="icon"
              variant="ghost"
              onClick={onEdit}
              className="h-10 w-10 text-gray-300 hover:text-white sm:h-11 sm:w-11"
              aria-label={`Modifica ${name}`}
            >
              <Pencil className="h-5 w-5" aria-hidden="true" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={onDelete}
              className="h-10 w-10 text-gray-300 hover:text-red-500 sm:h-11 sm:w-11"
              aria-label={`Elimina ${name}`}
            >
              <Trash2 className="h-5 w-5" aria-hidden="true" />
            </Button>
          </div>
        )}
      </div>
    </Card>
  )
}
