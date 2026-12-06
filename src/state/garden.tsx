import { createContext, use, useCallback, useMemo, useState, type ReactNode } from 'react';

import { INITIAL_PLANTS, planWaterDays, speciesById, type Plant, type Room } from '@/data/plants';

export type NewPlantInput = {
  speciesId: string;
  nickname: string;
  room: Room;
  wateringEveryDays: number;
};

type GardenState = {
  plants: Plant[];
  thirsty: Plant[];
  getPlant: (id: string) => Plant | undefined;
  markWatered: (id: string) => void;
  waterAllThirsty: () => void;
  toggleWaterDay: (id: string, dayOffset: number) => void;
  /** Adds a plant and returns it (it goes to the front of the grid). */
  addPlant: (input: NewPlantInput) => Plant;
  reset: () => void;
};

const GardenContext = createContext<GardenState | null>(null);

function watered(plant: Plant): Plant {
  return {
    ...plant,
    status: plant.status === 'needs-light' ? 'needs-light' : 'happy',
    lastWateredDaysAgo: 0,
    waterDays: planWaterDays(plant.wateringEveryDays, 0),
  };
}

export function GardenProvider({ children }: { children: ReactNode }) {
  const [plants, setPlants] = useState<Plant[]>(() => [...INITIAL_PLANTS]);

  const update = useCallback((id: string, change: (plant: Plant) => Plant) => {
    setPlants((current) => current.map((plant) => (plant.id === id ? change(plant) : plant)));
  }, []);

  const markWatered = useCallback((id: string) => update(id, watered), [update]);

  const waterAllThirsty = useCallback(() => {
    setPlants((current) => current.map((plant) => (plant.status === 'thirsty' ? watered(plant) : plant)));
  }, []);

  const toggleWaterDay = useCallback(
    (id: string, dayOffset: number) =>
      update(id, (plant) => ({
        ...plant,
        waterDays: plant.waterDays.includes(dayOffset)
          ? plant.waterDays.filter((day) => day !== dayOffset)
          : [...plant.waterDays, dayOffset].sort((a, b) => a - b),
      })),
    [update],
  );

  const addPlant = useCallback((input: NewPlantInput) => {
    const species = speciesById(input.speciesId);
    const plant: Plant = {
      id: `${species.id}-${Date.now().toString(36)}`,
      name: input.nickname.trim() || species.name,
      species: species.name,
      kind: species.kind,
      room: input.room,
      status: 'happy',
      wateringEveryDays: input.wateringEveryDays,
      light: species.light,
      humidity: species.humidity,
      tips: species.tips,
      lastWateredDaysAgo: 0,
      waterDays: planWaterDays(input.wateringEveryDays, 0),
    };
    setPlants((current) => [plant, ...current]);
    return plant;
  }, []);

  const reset = useCallback(() => setPlants([...INITIAL_PLANTS]), []);

  const value = useMemo<GardenState>(
    () => ({
      plants,
      thirsty: plants.filter((plant) => plant.status === 'thirsty'),
      getPlant: (id) => plants.find((plant) => plant.id === id),
      markWatered,
      waterAllThirsty,
      toggleWaterDay,
      addPlant,
      reset,
    }),
    [plants, markWatered, waterAllThirsty, toggleWaterDay, addPlant, reset],
  );

  return <GardenContext value={value}>{children}</GardenContext>;
}

export function useGarden(): GardenState {
  const context = use(GardenContext);
  if (!context) throw new Error('useGarden must be used inside <GardenProvider>');
  return context;
}
