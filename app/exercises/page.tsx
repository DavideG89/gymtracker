"use client"

import { useState } from "react"
import { useLiveQuery } from "dexie-react-hooks"
import { db, type Exercise } from "@/lib/db"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Dumbbell } from "lucide-react"
import { ExerciseCard } from "@/components/exercise-card"
import { ExerciseForm } from "@/components/exercise-form"

export default function ExercisesPage() {
  const exercises = useLiveQuery(() => db.exercises.toArray())
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null)
  const [filterMuscle, setFilterMuscle] = useState<string>("all")

  const muscleGroups = ["Petto", "Schiena", "Gambe", "Spalle", "Braccia", "Core"]

  const filteredExercises = exercises?.filter((ex) => filterMuscle === "all" || ex.muscleGroup === filterMuscle)

  const handleDelete = async (id: number) => {
    if (confirm("Sei sicuro di voler eliminare questo esercizio?")) {
      await db.exercises.delete(id)
    }
  }

  const handleEdit = (exercise: Exercise) => {
    setEditingExercise(exercise)
  }

  const handleSave = async (exercise: Omit<Exercise, "id">) => {
    if (editingExercise?.id) {
      await db.exercises.update(editingExercise.id, exercise)
      setEditingExercise(null)
    } else {
      await db.exercises.add(exercise)
      setIsAddDialogOpen(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#1C1C1E] text-white">
      <div className="safe-top mx-auto max-w-4xl px-3 pb-28 pt-6 sm:px-6">
        {/* Header */}
        <div className="mb-8 space-y-2">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Libreria Esercizi</h1>
          <p className="text-base text-gray-300 sm:text-lg">Gestisci i tuoi esercizi personalizzati</p>
        </div>

        {/* Filter and Add */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Select value={filterMuscle} onValueChange={setFilterMuscle}>
            <SelectTrigger className="h-12 w-full border-gray-700 bg-[#2C2C2E] sm:h-[46px] sm:w-[200px]">
              <SelectValue placeholder="Filtra per gruppo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tutti i gruppi</SelectItem>
              {muscleGroups.map((muscle) => (
                <SelectItem key={muscle} value={muscle}>
                  {muscle}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="h-12 bg-[#0A84FF] hover:bg-[#0A84FF]/90 sm:h-[46px]">
                <Plus className="mr-2 h-4 w-4" />
                Nuovo Esercizio
              </Button>
            </DialogTrigger>
            <DialogContent className="border-gray-700 bg-[#2C2C2E] text-white">
              <DialogHeader>
                <DialogTitle>Crea Nuovo Esercizio</DialogTitle>
              </DialogHeader>
              <ExerciseForm onSave={handleSave} onCancel={() => setIsAddDialogOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>

        {/* Exercise List */}
        {!exercises ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Dumbbell className="mx-auto mb-4 h-12 w-12 text-gray-500" aria-hidden="true" />
              <p className="text-gray-300">Caricamento esercizi...</p>
            </div>
          </div>
        ) : filteredExercises?.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Dumbbell className="mx-auto mb-4 h-12 w-12 text-gray-500" aria-hidden="true" />
              <p className="mb-2 text-lg text-gray-300">Nessun esercizio trovato</p>
              <p className="text-sm text-gray-400">
                {filterMuscle === "all" ? "Aggiungi il tuo primo esercizio" : "Prova con un altro filtro"}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {filteredExercises?.map((exercise) => (
              <ExerciseCard
                key={exercise.id}
                exercise={exercise}
                onEdit={() => handleEdit(exercise)}
                onDelete={() => handleDelete(exercise.id!)}
              />
            ))}
          </div>
        )}

        {/* Edit Dialog */}
        <Dialog open={!!editingExercise} onOpenChange={(open) => !open && setEditingExercise(null)}>
          <DialogContent className="border-gray-700 bg-[#2C2C2E] text-white">
            <DialogHeader>
              <DialogTitle>Modifica Esercizio</DialogTitle>
            </DialogHeader>
            {editingExercise && (
              <ExerciseForm exercise={editingExercise} onSave={handleSave} onCancel={() => setEditingExercise(null)} />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
