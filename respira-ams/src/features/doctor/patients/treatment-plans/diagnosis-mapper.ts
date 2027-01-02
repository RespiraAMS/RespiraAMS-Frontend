import { mapDiagnosisSnapshotToResult } from "../../diagnose/diagnosis-adapter";
import type { DiagnosisSnapshot } from "../../diagnose/types";
import type { ParsedDiagnosis } from "../types";

/**
 * Map an immutable `Diagnosis` snapshot from the clinical service to the view
 * model rendered by the treatment plan detail cards.
 */
export function mapDiagnosisSnapshotToParsed(
	snapshot: DiagnosisSnapshot
): ParsedDiagnosis {
	const dto = mapDiagnosisSnapshotToResult(snapshot);

	return {
		diagnosisId: dto.diagnosisId,
		severity: dto.severity,
		treatmentSite: dto.treatmentSite,
		metricsSeverityDiagnosis: dto.metricsSeverityDiagnosis.map((metric) => ({
			code: metric.code,
			kind: metric.kind,
			severity: metric.severity,
			treatmentSite: metric.treatmentSite,
			score: metric.score ?? null,
			majorMatched: metric.majorMatched ?? null,
			minorMatched: metric.minorMatched ?? null,
			evidences: metric.evidences,
		})),
		worthSuspected: dto.worthSuspected,
		heavySuspected: dto.heavySuspected,
		evidences: dto.evidences,
		missingVariables: dto.missingVariables,
		isPatientPregnantOrInLactationPhase:
			dto.isPatientPregnantOrInLactationPhase,
		otherInfections: dto.otherInfections,
		microbialTestResults: dto.microbialTestResults,
		allergy: {
			type: dto.allergy.type,
			allergicAntibiotics: dto.allergy.allergicAntibiotics,
		},
		protocols: dto.protocols.map((protocol) => ({
			id: protocol.id,
			severity: protocol.severity,
			treatmentSite: protocol.treatmentSite,
			medicines: protocol.medicines,
			pathogens: protocol.pathogens,
			criteria: protocol.criteria.map((criterion) => ({
				id: criterion.id ?? "",
				name: criterion.name ?? "",
				formula: criterion.formula ?? "",
			})),
		})),
	};
}
