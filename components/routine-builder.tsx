"use client"

import type React from "react"

import { useState } from "react"
import { useLiveQuery } from "dexie-react-hooks"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Trash2, Clock, ChevronUp, ChevronDown } from "lucide-react"
import { db, type Routine, type RoutineItem, type Exercise } from "@/lib/db"
import { calculateRoutineDuration } from "@/lib/utils"

interface RoutineBuilderProps {
  routine?: Routine
  onSave: (routine: Omit<Routine, "id">) => void
  onCancel: () => void
}

export function RoutineBuilder({ routine, onSave, onCancel }: RoutineBuilderProps) {
  const exercises = useLiveQuery(() => db.exercises.toArray())
  const [name, setName] = useState(routine?.name || "")
  const [items, setItems] = useState<RoutineItem[]>(routine?.items || [])
  const [showExerciseLibrary, setShowExerciseLibrary] = useState(false)

  const duration = exercises ? calculateRoutineDuration(items, exercises) : 0

  const handleAddExercise = (exercise: Exercise) => {
    const newItem: RoutineItem = {
      exerciseId: exercise.id!,
      scheme: { ...exercise.defaults },
    }
    setItems([...items, newItem])
    setShowExerciseLibrary(false)
  }

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index))
  }

  const handleMoveUp = (index: number) => {
    if (index === 0) return
    const newItems = [...items]
    ;[newItems[index - 1], newItems[index]] = [newItems[index], newItems[index - 1]]
    setItems(newItems)
  }

  const handleMoveDown = (index: number) => {
    if (index === items.length - 1) return
    const newItems = [...items]
    ;[newItems[index], newItems[index + 1]] = [newItems[index + 1], newItems[index]]
    setItems(newItems)
  }

  const handleUpdateScheme = (index: number, field: string, value: number) => {
    const newItems = [...items]
    newItems[index] = {
      ...newItems[index],
      scheme: {
        ...newItems[index].scheme,
        [field]: value,
      },
    }
    setItems(newItems)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || items.length === 0) {
      alert("Inserisci un nome e aggiungi almeno un esercizio")
      return
    }
    onSave({ name, items })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Routine Name */}
      <div className="space-y-2">
        <Label htmlFor="routineName">Nome Routine</Label>
        <Input
          id="routineName"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="es. Full Body A"
          required
          className="border-gray-700 bg-[#1C1C1E]"
        />
      </div>

      {/* Duration Badge */}
      {items.length > 0 && (
        <Badge variant="secondary" className="flex w-fit items-center gap-1 bg-[#0A84FF] text-white">
          <Clock className="h-3 w-3" aria-hidden="true" />
          Durata stimata: ~{duration} min
        </Badge>
      )}

      {/* Exercise Items */}
      <div className="space-y-3">
        <Label>Esercizi ({items.length})</Label>
        {items.length === 0 ? (
          <Card className="border-dashed border-gray-600 bg-[#1C1C1E] p-8 text-center">
            <p className="text-sm text-gray-300">
              Nessun esercizio aggiunto. Clicca su "Aggiungi Esercizio" per iniziare.
            </p>
          </Card>
        ) : (
          <div className="space-y-2">
            {items.map((item, index) => {
              const exercise = exercises?.find((ex) => ex.id === item.exerciseId)
              if (!exercise) return null

              return (
                <Card key={index} className="border-gray-700 bg-[#1C1C1E] p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex flex-col gap-1">
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          onClick={() => handleMoveUp(index)}
                          disabled={index === 0}
                          className="h-11 w-11 text-gray-300 hover:text-white disabled:opacity-30"
                          aria-label={`Sposta ${exercise.name} in alto`}
                        >
                          <ChevronUp className="h-5 w-5" aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          onClick={() => handleMoveDown(index)}
                          disabled={index === items.length - 1}
                          className="h-11 w-11 text-gray-300 hover:text-white disabled:opacity-30"
                          aria-label={`Sposta ${exercise.name} in basso`}
                        >
                          <ChevronDown className="h-5 w-5" aria-hidden="true" />
                        </Button>
                      </div>
                      <div>
                        <p className="font-semibold text-white">{exercise.name}</p>
                        <p className="text-xs text-gray-300">{exercise.muscleGroup}</p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => handleRemoveItem(index)}
                      className="h-11 w-11 text-gray-300 hover:text-red-500"
                      aria-label={`Rimuovi ${exercise.name}`}
                    >
                      <Trash2 className="h-5 w-5" aria-hidden="true" />
                    </Button>
                  </div>

                  <fieldset className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <legend className="sr-only">Parametri per {exercise.name}</legend>
                    <div className="space-y-1">
                      <Label htmlFor={`sets-${index}`} className="text-xs">
                        Serie
                      </Label>
                      <Input
                        id={`sets-${index}`}
                        type="number"
                        min="1"
                        value={item.scheme.sets}
                        onChange={(e) => handleUpdateScheme(index, "sets", Number.parseInt(e.target.value))}
                        className="h-9 border-gray-700 bg-[#2C2C2E]"
                      />
                    </div>

                    {exercise.unit === "kgxreps" ? (
                      <>
                        <div className="space-y-1">
                          <Label htmlFor={`reps-${index}`} className="text-xs">
                            Reps
                          </Label>
                          <Input
                            id={`reps-${index}`}
                            type="number"
                            min="1"
                            value={item.scheme.reps || 0}
                            onChange={(e) => handleUpdateScheme(index, "reps", Number.parseInt(e.target.value))}
                            className="h-9 border-gray-700 bg-[#2C2C2E]"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor={`kg-${index}`} className="text-xs">
                            Kg
                          </Label>
                          <Input
                            id={`kg-${index}`}
                            type="number"
                            min="0"
                            step="0.5"
                            value={item.scheme.kg || 0}
                            onChange={(e) => handleUpdateScheme(index, "kg", Number.parseFloat(e.target.value))}
                            className="h-9 border-gray-700 bg-[#2C2C2E]"
                          />
                        </div>
                      </>
                    ) : (
                      <div className="space-y-1">
                        <Label htmlFor={`time-${index}`} className="text-xs">
                          Tempo (s)
                        </Label>
                        <Input
                          id={`time-${index}`}
                          type="number"
                          min="1"
                          value={item.scheme.timeSec || 0}
                          onChange={(e) => handleUpdateScheme(index, "timeSec", Number.parseInt(e.target.value))}
                          className="h-9 border-gray-700 bg-[#2C2C2E]"
                        />
                      </div>
                    )}

                    <div className="space-y-1">
                      <Label htmlFor={`rest-${index}`} className="text-xs">
                        Rest (s)
                      </Label>
                      <Input
                        id={`rest-${index}`}
                        type="number"
                        min="0"
                        value={item.scheme.restSec}
                        onChange={(e) => handleUpdateScheme(index, "restSec", Number.parseInt(e.target.value))}
                        className="h-9 border-gray-700 bg-[#2C2C2E]"
                      />
                    </div>
                  </fieldset>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      {/* Add Exercise Button */}
      <Button
        type="button"
        variant="outline"
        onClick={() => setShowExerciseLibrary(!showExerciseLibrary)}
        className="w-full border-gray-700 bg-transparent"
      >
        <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
        Aggiungi Esercizio
      </Button>

      {/* Exercise Library */}
      {showExerciseLibrary && exercises && (
        <Card className="max-h-64 overflow-y-auto border-gray-700 bg-[#1C1C1E] p-4">
          <div className="space-y-2" role="list" aria-label="Libreria esercizi">
            {exercises.map((exercise) => (
              <button
                key={exercise.id}
                type="button"
                onClick={() => handleAddExercise(exercise)}
                className="flex w-full items-center justify-between rounded-lg bg-[#2C2C2E] p-3 text-left transition-colors hover:bg-[#3C3C3E]"
                role="listitem"
              >
                <div>
                  <p className="font-medium text-white">{exercise.name}</p>
                  <p className="text-xs text-gray-300">{exercise.muscleGroup}</p>
                </div>
                <Plus className="h-4 w-4 text-[#0A84FF]" aria-hidden="true" />
              </button>
            ))}
          </div>
        </Card>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1 border-gray-700 bg-transparent">
          Annulla
        </Button>
        <Button type="submit" className="flex-1 bg-[#0A84FF] hover:bg-[#0A84FF]/90">
          Salva Routine
        </Button>
      </div>
    </form>
  )
}
