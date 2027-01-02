"use client";

import { ExternalLink, Pill, ShieldAlert } from "lucide-react";
import { useTranslations } from "next-intl";

import { type PlanMedicineItem } from "../../types";
import { AwareBadge } from "../treatment-plan-utils";

interface PlanMedicinesAllergy {
	type: string;
	allergicAntibiotics: PlanMedicineItem[];
}

interface PlanMedicinesCardProps {
	medicines: PlanMedicineItem[];
	allergy?: PlanMedicinesAllergy | null;
	reasonForMedicineChoice?: string | null;
	status: number;
	closeReason?: string | null;
}

export function PlanMedicinesCard({
	medicines,
	allergy,
	reasonForMedicineChoice,
	status,
	closeReason,
}: PlanMedicinesCardProps) {
	const t = useTranslations("doctor.patients.treatmentPlan.medicines");

	const hasAllergies =
		allergy?.type === "Yes" && (allergy.allergicAntibiotics?.length ?? 0) > 0;

	return (
		<div className="rounded-2xl border border-border bg-card text-card-foreground p-5 sm:p-6 space-y-4 shadow-2xs">
			<h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
				<Pill className="h-4 w-4 text-primary" />
				<span>{t("title")}</span>
			</h4>

			{medicines.length === 0 ? (
				<p className="text-muted-foreground text-xs italic">{t("empty")}</p>
			) : (
				<div className="flex flex-wrap gap-2">
					{medicines.map((med) => (
						<a
							key={med.id}
							href={`/doctor/antibiotics/${encodeURIComponent(med.name)}`}
							target="_blank"
							rel="noopener noreferrer"
							title={med.name}
							className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-muted/40 dark:bg-muted/25 transition-colors hover:border-primary/50 hover:bg-primary/5"
						>
							<span className="inline-flex items-center gap-1 font-semibold text-foreground hover:text-primary hover:underline">
								{med.name}
								<ExternalLink className="h-3 w-3 shrink-0" />
							</span>
							<AwareBadge classification={med.classification} />
						</a>
					))}
				</div>
			)}

			{hasAllergies && (
				<div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3">
					<ShieldAlert className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
					<div className="text-xs space-y-1">
						<span className="block font-semibold text-rose-700 dark:text-rose-400">
							{t("allergyLabel")}
						</span>
						<span className="block font-medium text-foreground">
							{allergy?.allergicAntibiotics.map((a) => a.name).join(", ")}
						</span>
					</div>
				</div>
			)}

			{reasonForMedicineChoice && (
				<div className="pt-2 border-t border-border">
					<span className="text-xs text-muted-foreground block">
						{t("choiceReasonLabel")}
					</span>
					<p className="font-medium text-foreground mt-0.5">
						{reasonForMedicineChoice}
					</p>
				</div>
			)}

			{status === 1 && closeReason && (
				<div className="pt-2 border-t border-border">
					<span className="text-xs text-muted-foreground block">
						{t("closeReasonLabel")}
					</span>
					<p className="font-medium text-foreground mt-0.5">{closeReason}</p>
				</div>
			)}
		</div>
	);
}