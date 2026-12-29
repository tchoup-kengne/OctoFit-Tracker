import { CapabilityCard } from './CapabilityCard.js';
import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type WorkoutSuggestion = {
  title: string;
  reason: string;
};

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<WorkoutSuggestion[] | null>(null);
  const [error, setError] = useState('');
  const userEmail = 'mona@example.com';

  useEffect(() => {
    getJson<{ suggestions: WorkoutSuggestion[] }>(
      `/api/workouts/suggestions/${encodeURIComponent(userEmail)}`,
    )
      .then((data) => setSuggestions(data.suggestions))
      .catch((requestError: unknown) => {
        setError(requestError instanceof Error ? requestError.message : 'Unable to load workout suggestions');
      });
  }, []);

  if (error) {
    return <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns." error={error} />;
  }
  if (suggestions === null) {
    return <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns." loading />;
  }
  if (suggestions.length === 0) {
    return <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns." empty="No workout suggestions available." />;
  }

  return (
    <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns.">
      <ul className="list-group">
        {suggestions.map((suggestion, index) => (
          <li className="list-group-item" key={`${suggestion.title}-${index}`}>
            <strong>{suggestion.title}</strong>
            {suggestion.reason && <p className="mb-0">{suggestion.reason}</p>}
          </li>
        ))}
      </ul>
    </CapabilityCard>
  );
}
