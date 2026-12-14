export type CrewCredit = {
  job: string;
  names: Array<string>;
};

type CrewEntry = {
  id: number;
  name: string;
  job: string;
};

const featuredJobs: Array<[string, string]> = [
  ["Director", "Direção"],
  ["Screenplay", "Roteiro"],
  ["Writer", "Roteiro"],
  ["Director of Photography", "Fotografia"],
  ["Original Music Composer", "Música"],
  ["Editor", "Montagem"],
];

export function selectDirectors(crew: Array<CrewEntry>) {
  return [
    ...new Map(
      crew.flatMap(({ id, name, job }) => (job === "Director" ? [[id, name]] : [])),
    ).values(),
  ];
}

const jobOrder = [...new Set(featuredJobs.map(([, label]) => label))];

export function selectFeaturedCrew(crew: Array<CrewEntry>): Array<CrewCredit> {
  const people = new Map<string, Map<number, string>>();

  for (const { id, name, job } of crew) {
    const label = featuredJobs.find(([featuredJob]) => featuredJob === job)?.[1];
    if (label === undefined) {
      continue;
    }
    const names = people.get(label) ?? new Map<number, string>();
    names.set(id, name);
    people.set(label, names);
  }

  return jobOrder.flatMap((job) => {
    const names = people.get(job);
    return names ? [{ job, names: [...names.values()] }] : [];
  });
}
