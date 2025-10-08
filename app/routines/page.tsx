"use client"

import { useState } from "react"
import { useLiveQuery } from "dexie-react-hooks"
import { db, type Routine } from "@/lib/db"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, ListOrdered } from "lucide-react"
import { RoutineCard } from "@/components/routine-card"
import { RoutineBuilder } from "@/components/routine-builder"

export default function RoutinesPage() {
  const routines = useLiveQuery(() => db.routines.toArray())
  const [isBuilderOpen, setIsBuilderOpen] = useState(false)
  const [editingRoutine, setEditingRoutine] = useState<Routine | null>(null)

  const handleDelete = async (id: number) => {
    if (confirm("Sei sicuro di voler eliminare questa routine?")) {
      await db.routines.delete(id)
    }
  }

  const handleEdit = (routine: Routine) => {
    setEditingRoutine(routine)
  }

  const handleSave = async (routine: Omit<Routine, "id">) => {
    if (editingRoutine?.id) {
      await db.routines.update(editingRoutine.id, routine)
      setEditingRoutine(null)
    } else {
      await db.routines.add(routine)
      setIsBuilderOpen(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#1C1C1E] text-white">
      <div className="mx-auto max-w-4xl px-4 py-6 pb-24">
        {/* Header */}
        <div className="mb-8">
          <h1 className="mb-2 text-4xl font-bold tracking-tight">Le Mie Routine</h1>
          <p className="text-lg text-gray-300">Crea e gestisci i tuoi programmi di allenamento</p>
        </div>

        {/* Add Button */}
        <div className="mb-6">
          <Dialog open={isBuilderOpen} onOpenChange={setIsBuilderOpen}>
            <DialogTrigger asChild>
              <Button className="bg-[#0A84FF] hover:bg-[#0A84FF]/90">
                <Plus className="mr-2 h-4 w-4" />
                Nuova Routine
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto border-gray-700 bg-[#2C2C2E] text-white">
              <DialogHeader>
                <DialogTitle>Crea Nuova Routine</DialogTitle>
              </DialogHeader>
              <RoutineBuilder onSave={handleSave} onCancel={() => setIsBuilderOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>

        {/* Routine List */}
        {!routines ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <ListOrdered className="mx-auto mb-4 h-12 w-12 text-gray-500" aria-hidden="true" />
              <p className="text-gray-300">Caricamento routine...</p>
            </div>
          </div>
        ) : routines.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <ListOrdered className="mx-auto mb-4 h-12 w-12 text-gray-500" aria-hidden="true" />
              <p className="mb-2 text-lg text-gray-300">Nessuna routine trovata</p>
              <p className="text-sm text-gray-400">Crea la tua prima routine di allenamento</p>
            </div>
          </div>
        ) : (
          <div className="grid gap-4">
            {routines.map((routine) => (
              <RoutineCard
                key={routine.id}
                routine={routine}
                onEdit={() => handleEdit(routine)}
                onDelete={() => handleDelete(routine.id!)}
              />
            ))}
          </div>
        )}

        {/* Edit Dialog */}
        <Dialog open={!!editingRoutine} onOpenChange={(open) => !open && setEditingRoutine(null)}>
          <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto border-gray-700 bg-[#2C2C2E] text-white">
            <DialogHeader>
              <DialogTitle>Modifica Routine</DialogTitle>
            </DialogHeader>
            {editingRoutine && (
              <RoutineBuilder routine={editingRoutine} onSave={handleSave} onCancel={() => setEditingRoutine(null)} />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
