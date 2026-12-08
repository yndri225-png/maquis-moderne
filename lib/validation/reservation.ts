import { z } from "zod";
import { normalizeCIPhone } from "@/lib/phone";

export const RESERVATION_OCCASIONS = [
  "Repas entre amis",
  "Anniversaire",
  "Repas d'affaires",
  "Sortie en famille",
  "Privatisation",
  "Autre",
] as const;

export const reservationSchema = z.object({
  customer_name: z
    .string()
    .trim()
    .min(2, "Veuillez saisir votre nom (au moins 2 caractères).")
    .max(80, "Le nom ne doit pas dépasser 80 caractères."),
  phone: z
    .string()
    .trim()
    .transform((val, ctx) => {
      const normalized = normalizeCIPhone(val);
      if (!normalized) {
        ctx.addIssue({
          code: "custom",
          message:
            "Numéro ivoirien invalide (ex. 07 07 12 34 56 ou +225 07 07 12 34 56).",
        });
        return z.NEVER;
      }
      return normalized;
    }),
  email: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined))
    .pipe(z.string().email("Adresse e-mail invalide.").optional()),
  party_size: z.coerce
    .number()
    .int("Le nombre de personnes doit être un entier.")
    .min(1, "Minimum 1 personne.")
    .max(30, "Maximum 30 personnes par réservation en ligne."),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Veuillez choisir une date valide."),
  time: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "Veuillez choisir un créneau horaire."),
  occasion: z.string().trim().max(60).optional(),
  note: z
    .string()
    .trim()
    .max(500, "Votre demande spéciale ne doit pas dépasser 500 caractères.")
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null)),
  consent: z.literal(true, {
    message:
      "Vous devez accepter le traitement de vos données pour réserver.",
  }),
});

export type ReservationInput = z.infer<typeof reservationSchema>;
