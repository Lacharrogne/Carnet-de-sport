import {
  getDetailMode,
  type SportSpecificFieldsProps,
} from './workoutFormHelpers'
import {
  TextField,
  TextAreaField,
  NumberDetailField,
} from './WorkoutFormFields'
import { StrengthExercisesEditor } from './StrengthExercisesEditor'

export function SportSpecificFields({
  category,
  details,
  workouts,
  onChange,
}: SportSpecificFieldsProps) {
  const detailMode = getDetailMode(category)

  return (
    <section className="rounded-[2rem] border border-azur-400/10 bg-azur-400/5 p-5">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-azur-700">
        Détails spécifiques
      </p>

      <p className="mt-2 text-sm text-slate-600">
        Ces champs changent selon le sport choisi.
      </p>

      {detailMode === 'strength' ? (
        <div className="mt-5 space-y-5">
          <TextField
            label="Zones travaillées"
            value={details.bodyZones ?? ''}
            placeholder="Ex : pectoraux, triceps, épaules"
            onChange={(value) => onChange('bodyZones', value)}
          />

          <StrengthExercisesEditor
            exercises={details.strengthExercises ?? []}
            onChange={(exercises) => onChange('strengthExercises', exercises)}
            workouts={workouts}
          />
        </div>
      ) : null}

      {detailMode === 'endurance' ? (
        <div className="mt-5 space-y-5">
          <TextAreaField
            label="Programme prévu"
            value={details.exercises ?? ''}
            placeholder="Ex : échauffement, fractionné, retour au calme..."
            onChange={(value) => onChange('exercises', value)}
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <NumberDetailField
              label={
                category === 'marche' || category === 'randonnee'
                  ? 'Distance en km'
                  : 'Distance en km'
              }
              value={details.distance}
              placeholder="Ex : 5"
              onChange={(value) => onChange('distance', value)}
            />

            <TextField
              label="Allure"
              value={details.pace ?? ''}
              placeholder="Ex : 6:20/km"
              onChange={(value) => onChange('pace', value)}
            />

            <NumberDetailField
              label="Dénivelé en mètres"
              value={details.elevation}
              placeholder="Ex : 250"
              onChange={(value) => onChange('elevation', value)}
            />

            <TextField
              label="Zones travaillées"
              value={details.bodyZones ?? ''}
              placeholder="Ex : jambes, cardio"
              onChange={(value) => onChange('bodyZones', value)}
            />
          </div>
        </div>
      ) : null}

      {detailMode === 'bike' ? (
        <div className="mt-5 space-y-5">
          <TextAreaField
            label="Programme prévu"
            value={details.exercises ?? ''}
            placeholder="Ex : sortie endurance, travail en côte, vélocité..."
            onChange={(value) => onChange('exercises', value)}
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <NumberDetailField
              label="Distance en km"
              value={details.distance}
              placeholder="Ex : 40"
              onChange={(value) => onChange('distance', value)}
            />

            <TextField
              label="Vitesse / rythme"
              value={details.pace ?? ''}
              placeholder="Ex : 25 km/h"
              onChange={(value) => onChange('pace', value)}
            />

            <NumberDetailField
              label="Dénivelé en mètres"
              value={details.elevation}
              placeholder="Ex : 500"
              onChange={(value) => onChange('elevation', value)}
            />

            <TextField
              label="Zones travaillées"
              value={details.bodyZones ?? ''}
              placeholder="Ex : jambes, cardio"
              onChange={(value) => onChange('bodyZones', value)}
            />
          </div>
        </div>
      ) : null}

      {detailMode === 'swim' ? (
        <div className="mt-5 space-y-5">
          <TextAreaField
            label="Programme prévu"
            value={details.exercises ?? ''}
            placeholder="Ex : échauffement, séries, récupération..."
            onChange={(value) => onChange('exercises', value)}
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <NumberDetailField
              label="Distance en mètres"
              value={details.distance}
              placeholder="Ex : 1000"
              onChange={(value) => onChange('distance', value)}
            />

            <TextField
              label="Type de nage"
              value={details.swimmingStyle ?? ''}
              placeholder="Ex : crawl, brasse, dos"
              onChange={(value) => onChange('swimmingStyle', value)}
            />

            <TextField
              label="Allure / rythme"
              value={details.pace ?? ''}
              placeholder="Ex : 2:00/100m"
              onChange={(value) => onChange('pace', value)}
            />

            <TextField
              label="Zones travaillées"
              value={details.bodyZones ?? ''}
              placeholder="Ex : épaules, dos, cardio"
              onChange={(value) => onChange('bodyZones', value)}
            />
          </div>
        </div>
      ) : null}

      {detailMode === 'mobility' ? (
        <div className="mt-5 space-y-5">
          <TextAreaField
            label="Programme prévu"
            value={details.exercises ?? ''}
            placeholder="Ex : mobilité hanches, gainage, étirements..."
            onChange={(value) => onChange('exercises', value)}
          />

          <TextField
            label="Zones travaillées"
            value={details.bodyZones ?? ''}
            placeholder="Ex : dos, hanches, épaules"
            onChange={(value) => onChange('bodyZones', value)}
          />
        </div>
      ) : null}

      {detailMode === 'climb' ? (
        <div className="mt-5 space-y-5">
          <TextAreaField
            label="Programme prévu"
            value={details.exercises ?? ''}
            placeholder="Ex : bloc, voies, travail de doigts, gainage..."
            onChange={(value) => onChange('exercises', value)}
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <NumberDetailField
              label="Volume / dénivelé"
              value={details.elevation}
              placeholder="Ex : 300"
              onChange={(value) => onChange('elevation', value)}
            />

            <TextField
              label="Zones travaillées"
              value={details.bodyZones ?? ''}
              placeholder="Ex : avant-bras, dos, gainage"
              onChange={(value) => onChange('bodyZones', value)}
            />
          </div>
        </div>
      ) : null}

      {detailMode === 'simple' ? (
        <div className="mt-5 space-y-5">
          <TextAreaField
            label="Détails de la séance"
            value={details.exercises ?? ''}
            placeholder="Ex : type d’activité, objectif, sensations..."
            onChange={(value) => onChange('exercises', value)}
          />

          <TextField
            label="Zones travaillées"
            value={details.bodyZones ?? ''}
            placeholder="Ex : cardio, jambes, haut du corps"
            onChange={(value) => onChange('bodyZones', value)}
          />
        </div>
      ) : null}
    </section>
  )
}
