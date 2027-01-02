"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
	ArrowLeft,
	FileText,
	Loader2,
	User,
	UserCheck,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

import { formatDoctorFullName } from "../../doctors/constants";
import { useDoctorByAccountId } from "../../doctors/queries";
import {
	useDiagnosisDetail,
	usePatientByMedicalRecordCode,
	usePatientDetail,
	useTreatmentPlanDetail,
} from "../queries";
import { type ParsedDiagnosis } from "../types";
import { mapDiagnosisSnapshotToParsed } from "./diagnosis-mapper";
import { PlanMedicinesCard } from "./detail-sections/plan-medicines-card";
import { PlanClassificationCard } from "./detail-sections/plan-classification-card";
import { PlanSeverityMetricsCard } from "./detail-sections/plan-severity-metrics-card";
import { PlanPathogensCard } from "./detail-sections/plan-pathogens-card";
import { PlanProtocolsCard } from "./detail-sections/plan-protocols-card";

interface TreatmentPlanDetailPageProps {
	medicalRecordCode: string;
	planNumber: number;
}

export function TreatmentPlanDetailPage({
	medicalRecordCode,
	planNumber,
}: TreatmentPlanDetailPageProps) {
	const t = useTranslations("doctor.patients.treatmentPlan.detailPage");
	const tAdherence = useTranslations("doctor.patients.detail.adherence");
	const tDoctors = useTranslations("doctor.doctors");

	const {
		data: patient,
		isLoading: isLoadingPatient,
		isError: isPatientError,
	} = usePatientByMedicalRecordCode(medicalRecordCode);

	const {
		data: patientDetail,
		isLoading: isLoadingPatientDetail,
	} = usePatientDetail(patient?.id ?? "", { enabled: !!patient?.id });

	const sortedPlans = useMemo(() => {
		const plans = patientDetail?.treatmentPlans ?? [];
		return [...plans].sort(
			(a, b) =>
				new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
		);
	}, [patientDetail?.treatmentPlans]);

	const targetPlan =
		planNumber >= 1 ? sortedPlans[planNumber - 1] : undefined;

	const {
		data: plan,
		isLoading: isLoadingPlan,
		isError: isPlanError,
	} = useTreatmentPlanDetail(targetPlan?.id ?? null);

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

	const backHref = patient?.id
		? `/doctor/patients/${patient.id}`
		: "/doctor/patients";

	const isResolving =
		isLoadingPatient ||
		(!!patient && isLoadingPatientDetail) ||
		(!!targetPlan && isLoadingPlan);

	const isNotFound =
		!isResolving &&
		(isPatientError ||
			!patient ||
			!targetPlan ||
			!plan ||
			isPlanError);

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
		<div className="mx-auto w-full max-w-7xl space-y-6 p-4 text-foreground sm:p-6 lg:p-8">
			<header className="space-y-3">
				<Link
					href={backHref}
					className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary transition-colors hover:text-primary/80"
				>
					<ArrowLeft className="h-4 w-4" />
					{t("backToPatient")}
				</Link>

				<div className="flex flex-wrap items-start justify-between gap-3">
					<div className="space-y-1">
						<h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
							<span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
								<FileText className="h-5 w-5" />
							</span>
							{t("title")}
						</h1>
						{plan && (
							<p className="text-sm text-muted-foreground">
								{plan.patient?.name ?? "—"}
							</p>
						)}
					</div>

					{plan && (
						<span
							className={
								plan.status === 1
									? "mt-1 inline-flex items-center rounded-full border border-border bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground"
									: "mt-1 inline-flex items-center rounded-full border border-blue-500/30 bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-700 dark:text-blue-400"
							}
						>
							{statusLabel}
						</span>
					)}
				</div>
			</header>

			{isResolving ? (
				<div className="flex justify-center rounded-2xl border border-border bg-card py-20">
					<Loader2 className="h-8 w-8 animate-spin text-primary" />
				</div>
			) : isNotFound || !plan ? (
				<div className="space-y-4 rounded-2xl border border-destructive/40 bg-destructive/10 p-10 text-center">
					<p className="font-semibold text-destructive">{t("notFound")}</p>
					<p className="text-xs text-muted-foreground">
						{t("notFoundDescription")}
					</p>
					<Button asChild variant="outline" className="border-border">
						<Link href={backHref}>
							<ArrowLeft className="mr-1.5 h-4 w-4" />
							{t("backToPatient")}
						</Link>
					</Button>
				</div>
			) : (
				<div className="space-y-6">
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
						<div className="rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-2xs">
							<div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
								<User className="h-3.5 w-3.5" />
								<span>{t("patientLabel")}</span>
							</div>
							<p className="mt-2 text-base font-bold text-foreground">
								{plan.patient?.name ?? "—"}
							</p>
						</div>

						<div className="rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-2xs">
							<div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
								<UserCheck className="h-3.5 w-3.5" />
								<span>{t("doctorLabel")}</span>
							</div>
							{isLoadingDoctor ? (
								<p className="mt-2 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
									<Loader2 className="h-3.5 w-3.5 animate-spin" />
									{t("doctorLoading")}
								</p>
							) : (
								<p className="mt-2 text-base font-bold text-foreground">
									{doctorName}
								</p>
							)}
						</div>

						<div className="rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-2xs">
							<div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
								{t("statusLabel")}
							</div>
							<p className="mt-2 text-base font-bold text-foreground">
								{statusLabel}
							</p>
						</div>

						<div className="rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-2xs">
							<div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
								{t("adherenceLabel")}
							</div>
							<p className="mt-2 text-base font-bold text-foreground">
								{tAdherence(plan.adherenceState)}
							</p>
						</div>
					</div>

					<div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
						<div className="space-y-6 lg:col-span-2">
							{isLoadingDiagnosis && (
								<div className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-card py-10 text-xs text-muted-foreground">
									<Loader2 className="h-4 w-4 animate-spin text-primary" />
									{t("diagnosisLoading")}
								</div>
							)}

							{!isLoadingDiagnosis && isDiagnosisError && (
								<div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-5 text-xs font-medium text-destructive">
									{t("diagnosisError")}
								</div>
							)}

							{parsedDiagnosis && (
								<>
									<PlanClassificationCard diagnosis={parsedDiagnosis} />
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

						<aside className="space-y-6 lg:sticky lg:top-6 lg:col-span-1">
							<PlanMedicinesCard
								medicines={plan.medicines}
								allergy={parsedDiagnosis?.allergy}
								reasonForMedicineChoice={plan.reasonForMedicineChoice}
								status={plan.status}
								closeReason={plan.closeReason}
							/>
						</aside>
					</div>
				</div>
			)}
		</div>
	);
}
