"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Exercise } from "@/lib/db"

interface ExerciseFormProps {
  exercise?: Exercise
  onSave: (exercise: Omit<Exercise, "id">) => void
  onCancel: () => void
}

export function ExerciseForm({ exercise, onSave, onCancel }: ExerciseFormProps) {
  const [formData, setFormData] = useState({
    name: exercise?.name || "",
    muscleGroup: exercise?.muscleGroup || "Petto",
    unit: exercise?.unit || ("kgxreps" as "kgxreps" | "time"),
    sets: exercise?.defaults.sets || 3,
    reps: exercise?.defaults.reps || 10,
    kg: exercise?.defaults.kg || 0,
    timeSec: exercise?.defaults.timeSec || 30,
    restSec: exercise?.defaults.restSec || 60,
  })

  const muscleGroups = ["Petto", "Schiena", "Gambe", "Spalle", "Braccia", "Core"]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const exerciseData: Omit<Exercise, "id"> = {
      name: formData.name,
      muscleGroup: formData.muscleGroup,
      unit: formData.unit,
      defaults: {
        sets: formData.sets,
        restSec: formData.restSec,
        ...(formData.unit === "kgxreps" ? { reps: formData.reps, kg: formData.kg } : { timeSec: formData.timeSec }),
      },
    }

    onSave(exerciseData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nome Esercizio</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="es. Panca Piana"
          required
          className="border-gray-700 bg-[#1C1C1E]"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="muscleGroup">Gruppo Muscolare</Label>
        <Select
          value={formData.muscleGroup}
          onValueChange={(value) => setFormData({ ...formData, muscleGroup: value })}
        >
          <SelectTrigger className="border-gray-700 bg-[#1C1C1E]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {muscleGroups.map((muscle) => (
              <SelectItem key={muscle} value={muscle}>
                {muscle}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="unit">Tipo</Label>
        <Select
          value={formData.unit}
          onValueChange={(value: "kgxreps" | "time") => setFormData({ ...formData, unit: value })}
        >
          <SelectTrigger className="border-gray-700 bg-[#1C1C1E]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="kgxreps">Peso × Ripetizioni</SelectItem>
            <SelectItem value="time">Tempo</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="sets">Serie</Label>
          <Input
            id="sets"
            type="number"
            min="1"
            value={formData.sets}
            onChange={(e) => setFormData({ ...formData, sets: Number.parseInt(e.target.value) })}
            className="border-gray-700 bg-[#1C1C1E]"
          />
        </div>

        {formData.unit === "kgxreps" ? (
          <>
            <div className="space-y-2">
              <Label htmlFor="reps">Ripetizioni</Label>
              <Input
                id="reps"
                type="number"
                min="1"
                value={formData.reps}
                onChange={(e) => setFormData({ ...formData, reps: Number.parseInt(e.target.value) })}
                className="border-gray-700 bg-[#1C1C1E]"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="kg">Peso (kg)</Label>
              <Input
                id="kg"
                type="number"
                min="0"
                step="0.5"
                value={formData.kg}
                onChange={(e) => setFormData({ ...formData, kg: Number.parseFloat(e.target.value) })}
                className="border-gray-700 bg-[#1C1C1E]"
              />
            </div>
          </>
        ) : (
          <div className="space-y-2">
            <Label htmlFor="timeSec">Durata (sec)</Label>
            <Input
              id="timeSec"
              type="number"
              min="1"
              value={formData.timeSec}
              onChange={(e) => setFormData({ ...formData, timeSec: Number.parseInt(e.target.value) })}
              className="border-gray-700 bg-[#1C1C1E]"
            />
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="restSec">Recupero (sec)</Label>
          <Input
            id="restSec"
            type="number"
            min="0"
            value={formData.restSec}
            onChange={(e) => setFormData({ ...formData, restSec: Number.parseInt(e.target.value) })}
            className="border-gray-700 bg-[#1C1C1E]"
          />
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1 border-gray-700 bg-transparent">
          Annulla
        </Button>
        <Button type="submit" className="flex-1 bg-[#0A84FF] hover:bg-[#0A84FF]/90">
          Salva
        </Button>
      </div>
    </form>
  )
}
