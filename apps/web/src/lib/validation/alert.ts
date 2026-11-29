import { z } from "zod";

export const CITIES = [
  "Karachi",
  "Lahore",
  "Islamabad / Rawalpindi",
  "Multan",
  "Peshawar",
  "Quetta",
] as const;

export const EDUCATION_OPTIONS = [
  { value: "matric_inter", label: "Matric / Intermediate" },
  { value: "bachelor", label: "Graduation / Bachelor (14/16 Saal)" },
  { value: "master", label: "Master / MS / MPhil" },
  { value: "engineering_medical", label: "Engineering (PEC) / Medical" },
] as const;

export const alertFormSchema = z.object({
  city: z.string().min(1, "Shehar muntakhib karein"),
  education: z.string().min(1, "Taleem muntakhib karein"),
  email: z
    .string()
    .trim()
    .min(1, "Email address darj karein")
    .email("Sahi email address likhein (maslan name@example.com)"),
});

export type AlertFormValues = z.infer<typeof alertFormSchema>;
