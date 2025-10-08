import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import type { RoutineItem, Exercise } from "./db"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function calculateRoutineDuration(items: RoutineItem[], exercises: Exercise[]): number {
  let totalSeconds = 0

  for (const item of items) {
    const exercise = exercises.find((ex) => ex.id === item.exerciseId)
    if (!exercise) continue

    if (exercise.unit === "kgxreps") {
      // Estimate 3 seconds per rep
      const workTime = (item.scheme.reps || 0) * 3
      totalSeconds += item.scheme.sets * (workTime + item.scheme.restSec)
    } else {
      // Time-based exercise
      totalSeconds += item.scheme.sets * ((item.scheme.timeSec || 0) + item.scheme.restSec)
    }
  }

  // Convert to minutes and round
  return Math.round(totalSeconds / 60)
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, "0")}`
}
