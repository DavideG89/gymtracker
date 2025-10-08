"use client"

import { useLiveQuery } from "dexie-react-hooks"
import { db } from "@/lib/db"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { History, Calendar, Target } from "lucide-react"

export default function HistoryPage() {
  const sessions = useLiveQuery(() => db.sessions.orderBy("startedAt").reverse().toArray())

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("it-IT", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const totalWorkouts = sessions?.length || 0
  const totalSets = sessions?.reduce((sum, session) => sum + session.totalSets, 0) || 0

  return (
    <div className="min-h-screen bg-[#1C1C1E] text-white">
      <div className="safe-top mx-auto max-w-4xl px-3 pb-28 pt-6 sm:px-6">
        {/* Header */}
        <div className="mb-8 space-y-2">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Cronologia</h1>
          <p className="text-base text-gray-300 sm:text-lg">I tuoi allenamenti completati</p>
        </div>

        {/* Stats */}
        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          <Card className="border-gray-700 bg-[#2C2C2E] p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0A84FF]/20 sm:h-12 sm:w-12">
                <Target className="h-5 w-5 text-[#0A84FF] sm:h-6 sm:w-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm text-gray-300">Allenamenti totali</p>
                <p className="text-2xl font-bold sm:text-3xl">{totalWorkouts}</p>
              </div>
            </div>
          </Card>

          <Card className="border-gray-700 bg-[#2C2C2E] p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#34C759]/20 sm:h-12 sm:w-12">
                <History className="h-5 w-5 text-[#34C759] sm:h-6 sm:w-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm text-gray-300">Serie completate</p>
                <p className="text-2xl font-bold sm:text-3xl">{totalSets}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Session List */}
        {!sessions || sessions.length === 0 ? (
          <Card className="border-dashed border-gray-600 bg-[#2C2C2E] p-12 text-center">
            <History className="mx-auto mb-4 h-12 w-12 text-gray-500" aria-hidden="true" />
            <p className="mb-2 text-lg text-gray-300">Nessun allenamento completato</p>
            <p className="text-sm text-gray-400">Completa il tuo primo allenamento per vederlo qui</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {sessions.map((session) => (
              <Card key={session.id} className="border-gray-700 bg-[#2C2C2E] p-5">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="mb-2 text-xl font-bold">{session.routineName}</h3>
                    <div className="mb-3 flex flex-wrap gap-2">
                      <Badge variant="secondary" className="flex items-center gap-1 bg-gray-700 text-white">
                        <Calendar className="h-3 w-3" aria-hidden="true" />
                        {formatDate(session.startedAt)}
                      </Badge>
                      <Badge variant="secondary" className="bg-[#34C759] text-white">
                        {session.totalSets} serie
                      </Badge>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
