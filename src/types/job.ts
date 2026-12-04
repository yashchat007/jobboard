export interface Job {
  company: string;
  title: string;
  location: string;
  link: string;
  first_seen: string;
  location_listed: boolean;
}

export interface JobsPayload {
  last_updated: string;
  jobs: Job[];
}