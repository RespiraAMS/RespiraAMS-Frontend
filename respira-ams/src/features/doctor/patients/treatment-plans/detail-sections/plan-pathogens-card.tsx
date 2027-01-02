"use client";

import { AlertTriangle, Biohazard } from "lucide-react";
import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import { type ParsedDiagnosis } from "../../types";

interface PlanPathogensCardProps {
	heavySuspected?: ParsedDiagnosis["heavySuspected"];
	worthSuspected?: ParsedDiagnosis["worthSuspected"];
}

export function PlanPathogensCard({
	heavySuspected,
	worthSuspected,
}: PlanPathogensCardProps) {
	const t = useTranslations("doctor.patients.treatmentPlan.pathogens");

	return (
		<div className="rounded-2xl border border-border bg-card text-card-foreground p-5 sm:p-6 space-y-4 shadow-2xs">
			<h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
				<Biohazard className="h-4 w-4 text-primary" />
				<span>{t("title")}</span>
			</h4>

			{heavySuspected && heavySuspected.length > 0 && (
				<div className="space-y-1.5">
					<span className="text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-1">
						<AlertTriangle className="w-3.5 h-3.5" /> {t("highRiskLabel")}
					</span>
					<div className="flex flex-wrap gap-1.5">
						{heavySuspected.map((p, idx) => (
							<span
								key={`${p.id}-${idx}`}
								className="px-2.5 py-1 rounded-md text-xs font-semibold bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-500/30"
							>
								{p.name}
							</span>
						))}
					</div>
				</div>
			)}

			{worthSuspected && worthSuspected.length > 0 && (
				<div className="space-y-1.5 pt-2">
					<span className="text-xs font-medium text-muted-foreground block">
						{t("worthSuspectedLabel")}
					</span>
					<div className="flex flex-wrap gap-1.5">
						{worthSuspected.map((p, idx) => (
							<Badge
								key={`${p.id}-${idx}`}
								variant="outline"
								className="font-normal text-xs border-border text-foreground bg-background/50"
							>
								{p.name}
							</Badge>
						))}
					</div>
				</div>
			)}
		</div>
	);
}