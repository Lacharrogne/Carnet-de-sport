import type { SportCategoryId, StrengthExercise } from '../../types/workout'
import { getSportDetailMode } from '../../utils/sportDetails'
import { TextField, TextAreaField } from './PlanningFields'
import { StrengthExercisesEditor } from './StrengthExercisesEditor'

export function SportSpecificFields({
  category,
  exercises,
  distance,
  pace,
  swimmingStyle,
  elevation,
  bodyZones,
  strengthExercises,
  onExercisesChange,
  onDistanceChange,
  onPaceChange,
  onSwimmingStyleChange,
  onElevationChange,
  onBodyZonesChange,
  onStrengthExercisesChange,
}: {
  category: SportCategoryId
  exercises: string
  distance: string
  pace: string
  swimmingStyle: string
  elevation: string
  bodyZones: string
  strengthExercises: StrengthExercise[]
  onExercisesChange: (value: string) => void
  onDistanceChange: (value: string) => void
  onPaceChange: (value: string) => void
  onSwimmingStyleChange: (value: string) => void
  onElevationChange: (value: string) => void
  onBodyZonesChange: (value: string) => void
  onStrengthExercisesChange: (exercises: StrengthExercise[]) => void
}) {
const detailMode = getSportDetailMode(category)

  return (
    <section className="rounded-[2rem] border border-azur-400/10 bg-azur-400/5 p-5">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-azur-700">
        Détails préparés
      </p>

      <p className="mt-2 text-sm leading-6 text-slate-600">
        Prépare la séance maintenant pour ne plus avoir à tout détailler au
        moment de la validation.
      </p>

      {detailMode === 'strength' ? (
        <div className="mt-5 space-y-5">
          <TextField
            label="Zones travaillées"
            value={bodyZones}
            placeholder="Ex : pectoraux, triceps, épaules"
            onChange={onBodyZonesChange}
          />

          <StrengthExercisesEditor
            exercises={strengthExercises}
            onChange={onStrengthExercisesChange}
          />
        </div>
      ) : null}

      {detailMode === 'endurance' ? (
        <div className="mt-5 space-y-5">
          <TextAreaField
            label="Programme prévu"
            value={exercises}
            placeholder="Ex : échauffement, fractionné, retour au calme..."
            onChange={onExercisesChange}
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <TextField
              type="number"
              label="Distance en km"
              value={distance}
              placeholder="Ex : 5"
              onChange={onDistanceChange}
            />

            <TextField
              label="Allure"
              value={pace}
              placeholder="Ex : 6:20/km"
              onChange={onPaceChange}
            />

            <TextField
              type="number"
              label="Dénivelé en mètres"
              value={elevation}
              placeholder="Ex : 250"
              onChange={onElevationChange}
            />

            <TextField
              label="Zones travaillées"
              value={bodyZones}
              placeholder="Ex : jambes, cardio"
              onChange={onBodyZonesChange}
            />
          </div>
        </div>
      ) : null}

      {detailMode === 'bike' ? (
        <div className="mt-5 space-y-5">
          <TextAreaField
            label="Programme prévu"
            value={exercises}
            placeholder="Ex : sortie endurance, travail en côte, vélocité..."
            onChange={onExercisesChange}
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <TextField
              type="number"
              label="Distance en km"
              value={distance}
              placeholder="Ex : 40"
              onChange={onDistanceChange}
            />

            <TextField
              label="Vitesse / rythme"
              value={pace}
              placeholder="Ex : 25 km/h"
              onChange={onPaceChange}
            />

            <TextField
              type="number"
              label="Dénivelé en mètres"
              value={elevation}
              placeholder="Ex : 500"
              onChange={onElevationChange}
            />

            <TextField
              label="Zones travaillées"
              value={bodyZones}
              placeholder="Ex : jambes, cardio"
              onChange={onBodyZonesChange}
            />
          </div>
        </div>
      ) : null}

      {detailMode === 'swim' ? (
        <div className="mt-5 space-y-5">
          <TextAreaField
            label="Programme prévu"
            value={exercises}
            placeholder="Ex : échauffement, séries, récupération..."
            onChange={onExercisesChange}
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <TextField
              type="number"
              label="Distance en mètres"
              value={distance}
              placeholder="Ex : 1000"
              onChange={onDistanceChange}
            />

            <TextField
              label="Type de nage"
              value={swimmingStyle}
              placeholder="Ex : crawl, brasse, dos"
              onChange={onSwimmingStyleChange}
            />

            <TextField
              label="Allure / rythme"
              value={pace}
              placeholder="Ex : 2:00/100m"
              onChange={onPaceChange}
            />

            <TextField
              label="Zones travaillées"
              value={bodyZones}
              placeholder="Ex : épaules, dos, cardio"
              onChange={onBodyZonesChange}
            />
          </div>
        </div>
      ) : null}

      {detailMode === 'mobility' ? (
        <div className="mt-5 space-y-5">
          <TextAreaField
            label="Programme prévu"
            value={exercises}
            placeholder="Ex : mobilité hanches, gainage, étirements..."
            onChange={onExercisesChange}
          />

          <TextField
            label="Zones travaillées"
            value={bodyZones}
            placeholder="Ex : dos, hanches, épaules"
            onChange={onBodyZonesChange}
          />
        </div>
      ) : null}

      {detailMode === 'climb' ? (
        <div className="mt-5 space-y-5">
          <TextAreaField
            label="Programme prévu"
            value={exercises}
            placeholder="Ex : bloc, voies, travail de doigts, gainage..."
            onChange={onExercisesChange}
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <TextField
              type="number"
              label="Volume / dénivelé"
              value={elevation}
              placeholder="Ex : 300"
              onChange={onElevationChange}
            />

            <TextField
              label="Zones travaillées"
              value={bodyZones}
              placeholder="Ex : avant-bras, dos, gainage"
              onChange={onBodyZonesChange}
            />
          </div>
        </div>
      ) : null}

      {detailMode === 'simple' ? (
        <div className="mt-5 space-y-5">
          <TextAreaField
            label="Détails de la séance"
            value={exercises}
            placeholder="Ex : type d’activité, objectif, sensations..."
            onChange={onExercisesChange}
          />

          <TextField
            label="Zones travaillées"
            value={bodyZones}
            placeholder="Ex : cardio, jambes, haut du corps"
            onChange={onBodyZonesChange}
          />
        </div>
      ) : null}
    </section>
  )
}
