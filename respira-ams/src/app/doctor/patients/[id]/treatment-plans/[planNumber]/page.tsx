import { TreatmentPlanDetailPage } from "@/features/doctor/patients/treatment-plans/treatment-plan-detail-page";

export const metadata = {
	title: "Chi tiết Kế hoạch điều trị | RespiraAMS",
	description: "Xem chi tiết kế hoạch điều trị của bệnh nhân.",
};

export default async function TreatmentPlanDetailRoutePage({
	params,
}: {
	params: Promise<{ id: string; planNumber: string }>;
}) {
	const unwrappedParams = await params;
	const medicalRecordCode = decodeURIComponent(unwrappedParams.id);
	const planNumber = Number.parseInt(unwrappedParams.planNumber, 10);

	return (
		<TreatmentPlanDetailPage
			medicalRecordCode={medicalRecordCode}
			planNumber={Number.isFinite(planNumber) ? planNumber : 0}
		/>
	);
}
