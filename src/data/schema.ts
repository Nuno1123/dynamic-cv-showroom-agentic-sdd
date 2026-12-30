export interface ContactLink {
  label: string;
  href?: string | null;
}

export interface DeveloperInfo {
  name: string;
  title: string;
  location: string;
  portrait?: string | null;
  portraitBack?: string | null;
  links: ContactLink[];
}

export interface ExperienceEntry {
  id: string;
  role: string;
  company: string;
  dates: string;
  description?: string;
  logo?: string | null;
  demoVideo?: string | null;
  url?: string | null;
}

export interface EducationEntry {
  institution: string;
  qualification: string;
  dates: string;
  description?: string;
}

export interface LanguageEntry {
  name: string;
  proficiency: string;
}

export interface PlaceholderTokens {
  portrait: string;
  logo: string;
  demoVideo: string;
  link: string;
  description: string;
}

export interface CVData {
  developer: DeveloperInfo;
  intro: string;
  repositoryUrl?: string | null;
  skills: string[];
  experience: ExperienceEntry[];
  education: EducationEntry[];
  languages: LanguageEntry[];
  hobbies: string[];
  placeholders: PlaceholderTokens;
}
