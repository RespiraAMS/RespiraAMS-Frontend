"use client";

import { Stethoscope } from "lucide-react";
import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import { type ParsedDiagnosis } from "../../types";
import { translateSeverity, translateSite } from "../treatment-plan-utils";

const KNOWN_SEVERITIES = new Set(["Mild", "Moderate", "Severe", "Critical"]);
const KNOWN_SITES = new Set(["Outpatient", "Inpatient", "ICU", "IntensiveCareUnit"]);

interface PlanClassificationCardProps {
	diagnosis: ParsedDiagnosis;
}

export function PlanClassificationCard({ diagnosis }: PlanClassificationCardProps) {
	const t = useTranslations("doctor.patients.treatmentPlan");

	const severityLabel = KNOWN_SEVERITIES.has(diagnosis.severity)
		? t(`severity.${diagnosis.severity}`)
		: translateSeverity(diagnosis.severity);

	const siteLabel = KNOWN_SITES.has(diagnosis.treatmentSite)
		? t(`treatmentSite.${diagnosis.treatmentSite}`)
		: translateSite(diagnosis.treatmentSite);

	return (
		<div className="rounded-2xl border border-border bg-card text-card-foreground p-5 sm:p-6 space-y-4 shadow-2xs">
			<h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
				<Stethoscope className="h-4 w-4 text-primary" />
				<span>{t("classification.title")}</span>
			</h4>

			<div className="grid grid-cols-2 gap-3">
				<div className="p-4 rounded-xl bg-muted/50 dark:bg-muted/30 border border-border">
					<span className="text-xs text-muted-foreground block">
						{t("classification.severityLabel")}
					</span>
					<span className="mt-1 block text-lg font-bold text-foreground">
						{severityLabel}
					</span>
				</div>
				<div className="p-4 rounded-xl bg-muted/50 dark:bg-muted/30 border border-border">
					<span className="text-xs text-muted-foreground block">
						{t("classification.treatmentSiteLabel")}
					</span>
					<span className="mt-1 block text-lg font-bold text-foreground">
						{siteLabel}
					</span>
				</div>
			</div>

			{diagnosis.otherInfections?.length > 0 && (
				<div className="text-xs">
					<span className="text-muted-foreground block mb-1">
						{t("classification.otherInfectionsLabel")}
					</span>
					<div className="flex flex-wrap gap-1.5">
						{diagnosis.otherInfections.map((inf, idx) => (
							<Badge
								key={`${inf}-${idx}`}
								variant="secondary"
								className="text-[11px] bg-secondary text-secondary-foreground"
							>
								{inf}
							</Badge>
						))}
					</div>
				</div>
			)}
		</div>
	);
}