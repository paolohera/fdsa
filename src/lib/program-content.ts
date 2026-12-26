import { createStaticClient } from "@/lib/supabase/server-static";
import {
  baccalaureatePrograms,
  twoYearPrograms,
  shsPrograms,
  freshmanRequirements,
  transferRequirements,
  shsRequirements,
  type Program,
} from "@/lib/program-data";

export type RequirementGroup = { label: string; items: string[] };

export type ProgramContent = {
  program: Program;
  recognition: string;
  requirementGroups: RequirementGroup[];
  outcomePhotos: string[];
  trainingTitle: string;
  trainingPhotos: string[];
};

export const DEFAULT_TRAINING_TITLE = "Where You’ll Learn";

const collegeGroups: RequirementGroup[] = [
  { label: "Freshman Applicants", items: freshmanRequirements },
  { label: "Transfer Applicants", items: transferRequirements },
];

// The text used until an admin saves their own version.
export const programDefaults = [
  ...baccalaureatePrograms.map((program) => ({
    program,
    recognition: "Approved by CHED — Commission on Higher Education",
    requirementGroups: collegeGroups,
  })),
  ...twoYearPrograms.map((program) => ({
    program,
    recognition: "Approved by CAAP — Civil Aviation Authority of the Philippines",
    requirementGroups: collegeGroups,
  })),
  ...shsPrograms.map((program) => ({
    program,
    recognition: "Approved by DepEd — Department of Education",
    requirementGroups: [{ label: "Grade 11 Admission", items: shsRequirements }],
  })),
];

export async function getProgramContent(
  program: Program,
  recognition: string,
  requirementGroups: RequirementGroup[]
): Promise<ProgramContent> {
  const supabase = await createStaticClient();
  const { data } = await supabase
    .from("program_content")
    .select("*")
    .eq("code", program.code)
    .maybeSingle();

  if (!data) {
    return {
      program,
      recognition,
      requirementGroups,
      outcomePhotos: [],
      trainingTitle: DEFAULT_TRAINING_TITLE,
      trainingPhotos: [],
    };
  }

  return {
    program: {
      code: program.code,
      name: data.name,
      duration: data.duration,
      description: data.description,
      curriculum: data.curriculum,
      outcomes: data.outcomes,
    },
    recognition: data.recognition,
    requirementGroups: data.requirements,
    // A single photo saved before the carousel existed still shows.
    outcomePhotos: data.outcome_photos?.length
      ? data.outcome_photos
      : data.feature_image
        ? [data.feature_image]
        : [],
    trainingTitle: data.training_title || DEFAULT_TRAINING_TITLE,
    trainingPhotos: data.training_photos ?? [],
  };
}
