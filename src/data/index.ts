import rawCvData from "./cv.json";
import type { CVData } from "./schema";

const cvData: CVData = rawCvData satisfies CVData;

export function loadCvData(): CVData {
  return cvData;
}

export { cvData };
export default cvData;
export type {
  ContactLink,
  CVData,
  DeveloperInfo,
  EducationEntry,
  ExperienceEntry,
  LanguageEntry,
  PlaceholderTokens,
} from "./schema";
