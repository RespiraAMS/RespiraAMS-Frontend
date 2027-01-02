"use client";

import { useTranslations } from "next-intl";

const KNOWN_SEVERITIES = new Set(["Mild", "Moderate", "Severe", "Critical"]);
const KNOWN_SITES = new Set(["Outpatient", "Inpatient", "ICU", "IntensiveCareUnit"]);

export function AwareBadge({ classification }: { classification: string }) {
	switch (classification) {
		case "Access":
			return (
				<span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
					Access
				</span>
			);
		case "AccessWatch":
			return (
				<span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-teal-500/15 text-teal-700 dark:text-teal-400 border border-teal-500/30">
					Access-Watch
				</span>
			);
		case "Watch":
			return (
				<span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
					Watch
				</span>
			);
		case "Reserve":
			return (
				<span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-500/30">
					Reserve
				</span>
			);
		case "Others":
			return (
				<span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-700 dark:text-sky-400 border border-sky-500/30">
					Others
				</span>
			);
		case "Unclassified":
			return (
				<span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border">
					Unclassified
				</span>
			);
		default:
			return (
				<span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border">
					{classification}
				</span>
			);
	}
}

export function translateSeverity(
	severity: string,
	t?: (key: string) => string
): string {
	if (t && KNOWN_SEVERITIES.has(severity)) {
		return t(severity);
	}

	switch (severity) {
		case "Mild":
			return "Nhẹ";
		case "Moderate":
			return "Trung bình";
		case "Severe":
			return "Nặng";
		case "Critical":
			return "Nguy kịch";
		default:
			return severity;
	}
}

export function translateSite(
	site: string,
	t?: (key: string) => string
): string {
	if (t && KNOWN_SITES.has(site)) {
		return t(site);
	}

	switch (site) {
		case "Outpatient":
			return "Ngoại trú";
		case "Inpatient":
			return "Nội trú";
		case "ICU":
		case "IntensiveCareUnit":
			return "Hồi sức tích cực (ICU)";
		default:
			return site;
	}
}

export function SeverityText({ severity }: { severity: string }) {
	const t = useTranslations("doctor.patients.treatmentPlan.severity");
	return <>{translateSeverity(severity, (key) => t(key))}</>;
}

export function TreatmentSiteText({ site }: { site: string }) {
	const t = useTranslations("doctor.patients.treatmentPlan.treatmentSite");
	return <>{translateSite(site, (key) => t(key))}</>;
}