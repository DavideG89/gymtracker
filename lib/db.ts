import Dexie, { type EntityTable } from "dexie"

// Type definitions matching the schema requirements
export interface Exercise {
  id?: number
  name: string
  muscleGroup: string
  unit: "kgxreps" | "time"
  defaults: {
    sets: number
    reps?: number
    kg?: number
    timeSec?: number
    restSec: number
  }
}

export interface RoutineItem {
  exerciseId: number
  scheme: {
    sets: number
    reps?: number
    kg?: number
    timeSec?: number
    restSec: number
  }
}

export interface Routine {
  id?: number
  name: string
  items: RoutineItem[]
}

export interface Session {
  id?: number
  routineId: number
  routineName: string
  startedAt: string
  completedAt?: string
  totalSets: number
  durationMinutes?: number
}

// Dexie database class
class GymTrackerDB extends Dexie {
  exercises!: EntityTable<Exercise, "id">
  routines!: EntityTable<Routine, "id">
  sessions!: EntityTable<Session, "id">

  constructor() {
    super("GymTrackerDB")

    this.version(1).stores({
      exercises: "++id, name, muscleGroup",
      routines: "++id, name",
      sessions: "++id, startedAt, routineId",
    })
  }
}

export const db = new GymTrackerDB()

// Seed data function - runs only on first launch
export async function seedDatabase() {
  const exerciseCount = await db.exercises.count()

  if (exerciseCount === 0) {
    // Seed exercises with Italian names and proper defaults
    await db.exercises.bulkAdd([
      {
        name: "Push Up",
        muscleGroup: "Petto",
        unit: "kgxreps",
        defaults: { sets: 3, reps: 12, restSec: 60 },
      },
      {
        name: "Squat",
        muscleGroup: "Gambe",
        unit: "kgxreps",
        defaults: { sets: 4, reps: 10, kg: 20, restSec: 90 },
      },
      {
        name: "Plank",
        muscleGroup: "Core",
        unit: "time",
        defaults: { sets: 3, timeSec: 45, restSec: 45 },
      },
      {
        name: "Panca Piana",
        muscleGroup: "Petto",
        unit: "kgxreps",
        defaults: { sets: 4, reps: 8, kg: 60, restSec: 120 },
      },
      {
        name: "Stacco",
        muscleGroup: "Schiena",
        unit: "kgxreps",
        defaults: { sets: 3, reps: 6, kg: 80, restSec: 180 },
      },
      {
        name: "Trazioni",
        muscleGroup: "Schiena",
        unit: "kgxreps",
        defaults: { sets: 3, reps: 8, restSec: 90 },
      },
      {
        name: "Military Press",
        muscleGroup: "Spalle",
        unit: "kgxreps",
        defaults: { sets: 3, reps: 10, kg: 30, restSec: 90 },
      },
      {
        name: "Curl Bilanciere",
        muscleGroup: "Braccia",
        unit: "kgxreps",
        defaults: { sets: 3, reps: 12, kg: 15, restSec: 60 },
      },
      {
        name: "Dips",
        muscleGroup: "Braccia",
        unit: "kgxreps",
        defaults: { sets: 3, reps: 10, restSec: 60 },
      },
      {
        name: "Affondi",
        muscleGroup: "Gambe",
        unit: "kgxreps",
        defaults: { sets: 3, reps: 12, kg: 15, restSec: 60 },
      },
    ])

    // Seed a sample routine
    const exercises = await db.exercises.toArray()
    if (exercises.length >= 3) {
      await db.routines.add({
        name: "Full Body Principianti",
        items: [
          {
            exerciseId: exercises[0].id!,
            scheme: { sets: 3, reps: 15, restSec: 60 },
          },
          {
            exerciseId: exercises[1].id!,
            scheme: { sets: 4, reps: 10, kg: 20, restSec: 90 },
          },
          {
            exerciseId: exercises[2].id!,
            scheme: { sets: 3, timeSec: 45, restSec: 45 },
          },
        ],
      })
    }

    console.log("Database seeded successfully")
  }
}
