"use client"

import type React from "react"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { usePreferencesStore } from "@/lib/store"
import { db } from "@/lib/db"
import { Download, Upload, Trash2, Moon, Sun, Monitor } from "lucide-react"

export default function AccountPage() {
  const {
    theme,
    weightUnit,
    timeFormat,
    autoAdvance,
    soundsEnabled,
    hapticsEnabled,
    nickname,
    goal,
    daysPerWeek,
    setTheme,
    setWeightUnit,
    setTimeFormat,
    setAutoAdvance,
    setSoundsEnabled,
    setHapticsEnabled,
    setNickname,
    setGoal,
    setDaysPerWeek,
  } = usePreferencesStore()

  const [localNickname, setLocalNickname] = useState(nickname)

  const handleExportData = async () => {
    try {
      const exercises = await db.exercises.toArray()
      const routines = await db.routines.toArray()
      const sessions = await db.sessions.toArray()

      const data = {
        exercises,
        routines,
        sessions,
        exportedAt: new Date().toISOString(),
      }

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `gymtracker-backup-${new Date().toISOString().split("T")[0]}.json`
      a.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Export failed:", error)
      alert("Errore durante l'esportazione dei dati")
    }
  }

  const handleImportData = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      const text = await file.text()
      const data = JSON.parse(text)

      if (data.exercises) await db.exercises.bulkPut(data.exercises)
      if (data.routines) await db.routines.bulkPut(data.routines)
      if (data.sessions) await db.sessions.bulkPut(data.sessions)

      alert("Dati importati con successo!")
      window.location.reload()
    } catch (error) {
      console.error("Import failed:", error)
      alert("Errore durante l'importazione dei dati")
    }
  }

  const handleResetData = async () => {
    if (!confirm("Sei sicuro di voler eliminare tutti i dati? Questa azione è irreversibile.")) {
      return
    }

    try {
      await db.exercises.clear()
      await db.routines.clear()
      await db.sessions.clear()
      alert("Tutti i dati sono stati eliminati")
      window.location.reload()
    } catch (error) {
      console.error("Reset failed:", error)
      alert("Errore durante l'eliminazione dei dati")
    }
  }

  const themeIcons = {
    light: Sun,
    dark: Moon,
    system: Monitor,
  }

  const ThemeIcon = themeIcons[theme]

  return (
    <div className="min-h-screen bg-[#1C1C1E] text-white">
      <div className="safe-top mx-auto max-w-2xl px-3 pb-28 pt-6 sm:px-6">
        <div className="mb-6 space-y-2">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Impostazioni</h1>
          <p className="text-sm text-gray-300 sm:text-base">Personalizza l&apos;esperienza su tutti i tuoi dispositivi</p>
        </div>

        {/* Profile Section */}
        <Card className="mb-4 border-gray-700 bg-[#2C2C2E] p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-semibold">Profilo</h2>
          <div className="space-y-4">
            <div>
              <Label htmlFor="nickname">Nickname</Label>
              <Input
                id="nickname"
                type="text"
                value={localNickname}
                onChange={(e) => setLocalNickname(e.target.value)}
                onBlur={() => setNickname(localNickname)}
                placeholder="Il tuo nome"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="goal">Obiettivo</Label>
              <Select value={goal} onValueChange={(value: any) => setGoal(value)}>
                <SelectTrigger id="goal" className="mt-1 h-12 border-gray-700 bg-[#1c1c1e] text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="strength">Forza</SelectItem>
                  <SelectItem value="hypertrophy">Ipertrofia</SelectItem>
                  <SelectItem value="cardio">Cardio</SelectItem>
                  <SelectItem value="mobility">Mobilità</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="days">Giorni a settimana</Label>
              <Select value={daysPerWeek.toString()} onValueChange={(value) => setDaysPerWeek(Number.parseInt(value))}>
                <SelectTrigger id="days" className="mt-1 h-12 border-gray-700 bg-[#1c1c1e] text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                    <SelectItem key={day} value={day.toString()}>
                      {day} {day === 1 ? "giorno" : "giorni"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        {/* Appearance Section */}
        <Card className="mb-4 border-gray-700 bg-[#2C2C2E] p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-semibold">Aspetto</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>Tema</Label>
                <p className="text-sm text-gray-400">Scegli il tema dell&apos;app</p>
              </div>
              <div className="flex gap-2">
                {(["light", "dark", "system"] as const).map((t) => {
                  const Icon = themeIcons[t]
                  return (
                    <Button
                      key={t}
                      variant={theme === t ? "default" : "outline"}
                      size="icon"
                      onClick={() => setTheme(t)}
                      aria-label={`Tema ${t}`}
                      className={theme === t ? "h-11 w-11" : "h-11 w-11 border-gray-600 bg-transparent text-gray-300"}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </Button>
                  )
                })}
              </div>
            </div>
          </div>
        </Card>

        {/* Units & Preferences Section */}
        <Card className="mb-4 border-gray-700 bg-[#2C2C2E] p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-semibold">Unità e Preferenze</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="weight-unit">Unità di peso</Label>
                <p className="text-sm text-gray-400">Kg o Lb</p>
              </div>
              <Select value={weightUnit} onValueChange={(value: any) => setWeightUnit(value)}>
                <SelectTrigger id="weight-unit" className="h-12 w-24 border-gray-700 bg-[#1c1c1e] text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="kg">Kg</SelectItem>
                  <SelectItem value="lb">Lb</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="time-format">Formato tempo</Label>
                <p className="text-sm text-gray-400">Secondi o minuti</p>
              </div>
              <Select value={timeFormat} onValueChange={(value: any) => setTimeFormat(value)}>
                <SelectTrigger id="time-format" className="h-12 w-24 border-gray-700 bg-[#1c1c1e] text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sec">Sec</SelectItem>
                  <SelectItem value="min">Min</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="auto-advance">Auto-avanzamento</Label>
                <p className="text-sm text-gray-400">
                  Passa automaticamente al set successivo dopo il recupero
                </p>
              </div>
              <Switch id="auto-advance" checked={autoAdvance} onCheckedChange={setAutoAdvance} />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="sounds">Suoni</Label>
                <p className="text-sm text-gray-400">Abilita feedback sonori</p>
              </div>
              <Switch id="sounds" checked={soundsEnabled} onCheckedChange={setSoundsEnabled} />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="haptics">Feedback tattile</Label>
                <p className="text-sm text-gray-400">Vibrazione su azioni</p>
              </div>
              <Switch id="haptics" checked={hapticsEnabled} onCheckedChange={setHapticsEnabled} />
            </div>
          </div>
        </Card>

        {/* Data Management Section */}
        <Card className="mb-4 border-gray-700 bg-[#2C2C2E] p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-semibold">Gestione Dati</h2>
          <div className="space-y-3">
            <Button
              onClick={handleExportData}
              variant="outline"
              className="w-full justify-start border-gray-700 bg-transparent text-white hover:bg-white/10"
              size="lg"
            >
              <Download className="mr-2 h-5 w-5" aria-hidden="true" />
              Esporta dati (JSON)
            </Button>

            <label htmlFor="import-file">
              <Button
                variant="outline"
                className="w-full justify-start border-gray-700 bg-transparent text-white hover:bg-white/10"
                size="lg"
                asChild
              >
                <span>
                  <Upload className="mr-2 h-5 w-5" aria-hidden="true" />
                  Importa dati (JSON)
                </span>
              </Button>
              <input id="import-file" type="file" accept=".json" onChange={handleImportData} className="sr-only" />
            </label>

            <Button
              onClick={handleResetData}
              variant="destructive"
              className="w-full justify-start bg-red-500/10 text-red-400 hover:bg-red-500/20"
              size="lg"
            >
              <Trash2 className="mr-2 h-5 w-5" aria-hidden="true" />
              Elimina tutti i dati
            </Button>
          </div>
        </Card>

        {/* Privacy Section */}
        <Card className="border-gray-700 bg-[#2C2C2E] p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-semibold">Privacy</h2>
          <p className="text-sm leading-relaxed text-gray-300">
            GymTracker è un'app completamente offline. Tutti i tuoi dati sono salvati localmente sul tuo dispositivo
            tramite IndexedDB. Non vengono inviati a nessun server esterno. Puoi esportare i tuoi dati in qualsiasi
            momento per creare un backup.
          </p>
        </Card>
      </div>
    </div>
  )
}
