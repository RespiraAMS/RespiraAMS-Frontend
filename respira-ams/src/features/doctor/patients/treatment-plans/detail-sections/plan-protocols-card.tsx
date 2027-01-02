"use client";

import React, { useMemo, useState } from "react";
import {
	ChevronDown,
	ChevronUp,
	ClipboardList,
	ExternalLink,
	FilterX,
	Search,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { type ParsedDiagnosis } from "../../types";
import { translateSeverity, translateSite, AwareBadge } from "../treatment-plan-utils";

const KNOWN_SEVERITIES = new Set(["Mild", "Moderate", "Severe", "Critical"]);
const KNOWN_SITES = new Set(["Outpatient", "Inpatient", "ICU", "IntensiveCareUnit"]);
const AWARE_FILTERS = [
	"Access",
	"AccessWatch",
	"Watch",
	"Reserve",
	"Others",
	"Unclassified",
] as const;

interface PlanProtocolsCardProps {
	protocols: ParsedDiagnosis["protocols"];
}

export function PlanProtocolsCard({ protocols }: PlanProtocolsCardProps) {
	const t = useTranslations("doctor.patients.treatmentPlan");
	const [isOpen, setIsOpen] = useState(false);
	const [search, setSearch] = useState("");
	const [awareFilter, setAwareFilter] = useState<string>("ALL");

	const filteredProtocols = useMemo(() => {
		const q = search.trim().toLowerCase();

		return (protocols ?? [])
			.map((proto, idx) => {
				const criteriaMatch =
					q.length > 0 &&
					proto.criteria.some((c) => c.name.toLowerCase().includes(q));

				const combos = proto.medicines
					.map((combo, cIdx) => ({ combo, cIdx }))
					.filter(({ combo }) =>
						combo.some((med) => {
							const matchesQuery =
								!q ||
								criteriaMatch ||
								med.name.toLowerCase().includes(q);
							const matchesAware =
								awareFilter === "ALL" ||
								med.classification === awareFilter;
							return matchesQuery && matchesAware;
						})
					);

				return { proto, idx, combos };
			})
			.filter((group) => group.combos.length > 0);
	}, [protocols, search, awareFilter]);

	if (!protocols?.length) return null;

	const hasActiveFilter = search.trim().length > 0 || awareFilter !== "ALL";

	return (
		<div className="rounded-2xl border border-border bg-card text-card-foreground p-5 sm:p-6 space-y-4 shadow-2xs">
			<button
				type="button"
				onClick={() => setIsOpen((prev) => !prev)}
				aria-expanded={isOpen}
				className="flex w-full items-center justify-between gap-2 text-left"
			>
				<span className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
					<ClipboardList className="h-4 w-4 text-primary" />
					{t("protocols.title", { count: protocols.length })}
				</span>
				<span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-primary">
					{isOpen ? t("protocols.collapse") : t("protocols.expand")}
					{isOpen ? (
						<ChevronUp className="h-3.5 w-3.5" />
					) : (
						<ChevronDown className="h-3.5 w-3.5" />
					)}
				</span>
			</button>

			{isOpen && (
				<div className="space-y-4">
					<div className="space-y-3 rounded-xl border border-border bg-muted/30 p-3.5">
						<div className="relative">
							<Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
							<Input
								type="search"
								value={search}
								onChange={(e) => setSearch(e.target.value)}
								placeholder={t("protocols.searchPlaceholder")}
								className="border-input bg-background pl-9 text-foreground"
							/>
						</div>

						<div className="flex flex-wrap items-center gap-1.5">
							<span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
								{t("protocols.filterAwareLabel")}
							</span>
							<button
								type="button"
								onClick={() => setAwareFilter("ALL")}
								className={cn(
									"rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors",
									awareFilter === "ALL"
										? "border-primary bg-primary/15 text-primary"
										: "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
								)}
							>
								{t("protocols.filterAll")}
							</button>
							{AWARE_FILTERS.map((value) => (
								<button
									key={value}
									type="button"
									onClick={() => setAwareFilter(value)}
									className={cn(
										"rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors",
										awareFilter === value
											? "border-primary bg-primary/15 text-primary"
											: "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
									)}
								>
									{t(`aware.${value}`)}
								</button>
							))}
						</div>

						<div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
							<span>
								{t("protocols.resultCount", {
									count: filteredProtocols.length,
									total: protocols.length,
								})}
							</span>
							{hasActiveFilter && (
								<button
									type="button"
									onClick={() => {
										setSearch("");
										setAwareFilter("ALL");
									}}
									className="inline-flex items-center gap-1 font-semibold text-primary hover:text-primary/80"
								>
									<FilterX className="h-3.5 w-3.5" />
									{t("protocols.clearFilter")}
								</button>
							)}
						</div>
					</div>

					{filteredProtocols.length === 0 ? (
						<div className="rounded-xl border border-dashed border-border bg-muted/20 p-6 text-center text-xs italic text-muted-foreground">
							{t("protocols.emptyFilter")}
						</div>
					) : (
						<div className="space-y-3">
							{filteredProtocols.map(({ proto, idx, combos }) => {
								const severityLabel = KNOWN_SEVERITIES.has(proto.severity)
									? t(`severity.${proto.severity}`)
									: translateSeverity(proto.severity);

								const siteLabel = KNOWN_SITES.has(proto.treatmentSite)
									? t(`treatmentSite.${proto.treatmentSite}`)
									: translateSite(proto.treatmentSite);

								return (
									<div
										key={`${proto.id}-${idx}`}
										className="rounded-xl border border-border bg-background p-4 space-y-3"
									>
										<div className="flex flex-wrap items-center justify-between gap-2">
											<span className="text-sm font-semibold text-foreground">
												{t("protocols.groupHeader", {
													index: idx + 1,
													severity: severityLabel,
													site: siteLabel,
												})}
											</span>
											{proto.criteria.length > 0 && (
												<Badge
													variant="outline"
													className="whitespace-normal border-amber-500/30 bg-amber-500/10 text-[11px] font-medium text-amber-700 dark:text-amber-400"
												>
													{t("protocols.criteriaLabel", {
														criteria: proto.criteria
															.map((c) => c.name)
															.join("; "),
													})}
												</Badge>
											)}
										</div>

										<div className="space-y-2">
											{combos.map(({ combo, cIdx }) => (
												<div
													key={`${proto.id}-combo-${cIdx}`}
													className="flex flex-wrap items-center gap-1.5 rounded-lg border border-border bg-muted/20 p-2.5"
												>
													<span className="mr-1 text-[11px] font-bold text-muted-foreground">
														#{cIdx + 1}
													</span>
													{combo.map((med, mIdx) => (
														<React.Fragment key={`${med.id}-${mIdx}`}>
															{mIdx > 0 && (
																<span className="text-xs font-bold text-muted-foreground">
																	+
																</span>
															)}
															<a
																href={`/doctor/antibiotics/${encodeURIComponent(med.name)}`}
																target="_blank"
																rel="noopener noreferrer"
																className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary"
															>
																{med.name}
																<ExternalLink className="h-3 w-3 shrink-0" />
																<AwareBadge classification={med.classification} />
															</a>
														</React.Fragment>
													))}
												</div>
											))}
										</div>
									</div>
								);
							})}
						</div>
					)}
				</div>
			)}
		</div>
	);
}
