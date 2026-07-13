import { z } from "zod";

export const GeneratedPlanSchema = z.object({
  hypothesis: z.string().min(20),
  attackPath: z.array(z.string().min(2)).min(3).max(7),
  roles: z
    .array(
      z.object({
        id: z.enum(["attacker", "defender", "verifier"]),
        title: z.string().min(2),
        objective: z.string().min(10),
        method: z.string().min(10),
        expectedOutput: z.string().min(10),
      }),
    )
    .length(3),
  policyChecks: z.array(z.string().min(8)).min(3).max(6),
  successCriteria: z.array(z.string().min(8)).min(3).max(5),
  stopConditions: z.array(z.string().min(8)).min(2).max(5),
});

export type GeneratedPlan = z.infer<typeof GeneratedPlanSchema>;
