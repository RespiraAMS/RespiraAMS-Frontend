"use client";

import { useMemo } from "react";
import { FileText, Loader2, User, UserCheck } from "lucide-react";
import { useTranslations } from "next-intl";

import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";

import { formatDoctorFullName } from "../../doctors/constants";
import { useDoctorByAccountId } from "../../doctors/queries";
import { useDiagnosisDetail, useTreatmentPlanDetail } from "../queries";
import { type ParsedDiagnosis } from "../types";
import { mapDiagnosisSnapshotToParsed } from "./diagnosis-mapper";
import { PlanMedicinesCard } from "./detail-sections/plan-medicines-card";
import { PlanClassificationCard } from "./detail-sections/plan-classification-card";
import { PlanSeverityMetricsCard } from "./detail-sections/plan-severity-metrics-card";
import { PlanPathogensCard } from "./detail-sections/plan-pathogens-card";
import { PlanProtocolsCard } from "./detail-sections/plan-protocols-card";

interface TreatmentPlanDetailDialogProps {
	planId: string | null;
	onClose: () => void;
}

export function TreatmentPlanDetailDialog({
	planId,
	onClose,
}: TreatmentPlanDetailDialogProps) {
	const t = useTranslations("doctor.patients.treatmentPlan.detailDialog");
	const tAdherence = useTranslations("doctor.patients.detail.adherence");
	const tDoctors = useTranslations("doctor.doctors");

	const { data: plan, isLoading } = useTreatmentPlanDetail(planId);
	const {
		data: diagnosisSnapshot,
		isLoading: isLoadingDiagnosis,
		isError: isDiagnosisError,
	} = useDiagnosisDetail(plan?.diagnosisId);
	const { data: doctor, isLoading: isLoadingDoctor } = useDoctorByAccountId(
		plan?.doctorId
	);

	const parsedDiagnosis = useMemo<ParsedDiagnosis | null>(() => {
		if (!diagnosisSnapshot) return null;
		return mapDiagnosisSnapshotToParsed(diagnosisSnapshot);
	}, [diagnosisSnapshot]);

	let doctorName = "—";
	if (doctor) {
		doctorName = formatDoctorFullName(doctor, (key) =>
			key === "Professor"
				? tDoctors("prefixes.Professor")
				: key === "AssociateProfessor"
				? tDoctors("prefixes.AssociateProfessor")
				: tDoctors("prefixes.Default")
		);
	} else if (plan?.doctorId) {
		doctorName = t("doctorFallback", { id: plan.doctorId.slice(0, 8) });
	}

	const statusLabel = plan
		? plan.status === 1
			? t("statusClosed")
			: t("statusInProgress")
		: "";

	return (
		<Dialog open={!!planId} onOpenChange={(open) => !open && onClose()}>
			<DialogContent className="sm:max-w-4xl border-border bg-popover text-popover-foreground max-h-[90vh] overflow-y-auto">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2 text-xl text-foreground">
						<FileText className="w-5 h-5 text-primary" />
						{t("title")}
						{plan && (
							<span className="text-xs font-mono font-normal text-muted-foreground bg-muted border border-border px-2 py-0.5 rounded">
								#{plan.id.slice(0, 8)}
							</span>
						)}
					</DialogTitle>
				</DialogHeader>

				{isLoading ? (
					<div className="flex justify-center py-12">
						<Loader2 className="w-8 h-8 animate-spin text-primary" />
					</div>
				) : !plan ? (
					<div className="text-center py-10 text-destructive font-medium">
						{t("loadError")}
					</div>
				) : (
					<div className="space-y-5 text-sm text-foreground">
						<div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border border-border bg-muted/30 px-3 py-2.5 text-xs">
							<span className="inline-flex items-center gap-1.5">
								<User className="w-3.5 h-3.5 text-muted-foreground" />
								<span className="text-muted-foreground">
									{t("patientLabel")}
								</span>
								<span className="font-semibold text-foreground">
									{plan.patient?.name ?? "—"}
								</span>
							</span>

							<span className="inline-flex items-center gap-1.5">
								<UserCheck className="w-3.5 h-3.5 text-muted-foreground" />
								<span className="text-muted-foreground">
									{t("doctorLabel")}
								</span>
								{isLoadingDoctor ? (
									<span className="inline-flex items-center gap-1 text-muted-foreground">
										<Loader2 className="w-3 h-3 animate-spin" />
										{t("doctorLoading")}
									</span>
								) : (
									<span className="font-semibold text-foreground">
										{doctorName}
									</span>
								)}
							</span>

							<span className="inline-flex items-center gap-1.5">
								<span className="text-muted-foreground">
									{t("statusLabel")}
								</span>
								<span className="font-semibold text-foreground">
									{statusLabel}
								</span>
							</span>

							<span className="inline-flex items-center gap-1.5">
								<span className="text-muted-foreground">
									{t("adherenceLabel")}
								</span>
								<span className="font-semibold text-foreground">
									{tAdherence(plan.adherenceState)}
								</span>
							</span>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<PlanMedicinesCard
								medicines={plan.medicines}
								reasonForMedicineChoice={plan.reasonForMedicineChoice}
								status={plan.status}
								closeReason={plan.closeReason}
							/>

							{parsedDiagnosis && (
								<PlanClassificationCard diagnosis={parsedDiagnosis} />
							)}
						</div>

						{isLoadingDiagnosis && (
							<div className="flex items-center justify-center gap-2 py-6 text-xs text-muted-foreground">
								<Loader2 className="w-4 h-4 animate-spin text-primary" />
								{t("diagnosisLoading")}
							</div>
						)}

						{!isLoadingDiagnosis && isDiagnosisError && (
							<div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-xs font-medium text-destructive">
								{t("diagnosisError")}
							</div>
						)}

						{parsedDiagnosis && (
							<>
								<PlanSeverityMetricsCard
									metrics={parsedDiagnosis.metricsSeverityDiagnosis}
								/>

								<PlanPathogensCard
									heavySuspected={parsedDiagnosis.heavySuspected}
									worthSuspected={parsedDiagnosis.worthSuspected}
								/>

								<PlanProtocolsCard protocols={parsedDiagnosis.protocols} />
							</>
						)}
					</div>
				)}
			</DialogContent>
		</Dialog>
	);
}
