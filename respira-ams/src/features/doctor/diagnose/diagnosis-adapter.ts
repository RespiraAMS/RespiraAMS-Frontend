import type {
	AllergyType,
	ClinicalValueSnapshot,
	DiagnosisResultDto,
	DiagnosisSnapshot,
	EvidenceDto,
	EvidenceSnapshot,
	MetricSeverityDiagnosisDto,
	MicCategory,
	TreatmentProtocolDto,
	VariableValueType,
} from "./types";

/**
 * Convert a serialized `ClinicalValueSnapshot` back to its plain primitive
 * value. Also tolerates already-plain values so legacy payloads keep working.
 */
export function snapshotValueToPrimitive(
	value: ClinicalValueSnapshot | boolean | number | string | null | undefined
): string | number | boolean | undefined {
	if (value === null || value === undefined) return undefined;
	if (typeof value !== "object") return value;

	switch (value.valueType) {
		case "Boolean":
			return value.booleanValue ?? undefined;
		case "Numeric":
			return value.numericValue ?? undefined;
		case "Categorical":
			return value.categoricalValue ?? undefined;
		default:
			if (value.booleanValue !== null && value.booleanValue !== undefined) {
				return value.booleanValue;
			}
			if (value.numericValue !== null && value.numericValue !== undefined) {
				return value.numericValue;
			}
			if (value.categoricalValue !== null && value.categoricalValue !== undefined) {
				return value.categoricalValue;
			}
			return undefined;
	}
}

function toEvaluatedBoolean(
	value: EvidenceSnapshot["evaluatedValue"]
): boolean | undefined {
	const primitive = snapshotValueToPrimitive(value);
	if (primitive === undefined) return undefined;
	if (typeof primitive === "boolean") return primitive;
	if (typeof primitive === "number") return primitive !== 0;
	const lower = primitive.trim().toLowerCase();
	if (lower === "true") return true;
	if (lower === "false") return false;
	return primitive.trim() !== "";
}

/**
 * Remove duplicate entries by `id` while keeping the original order. The
 * backend can emit the same pathogen more than once when several protocols
 * contribute the same suspected pathogen.
 */
function uniqueById<T extends { id?: string | null }>(
	items: T[] | null | undefined
): T[] {
	const list = items ?? [];
	const seen = new Set<string>();
	const result: T[] = [];
	for (const item of list) {
		const id = item.id ?? "";
		if (id && seen.has(id)) continue;
		if (id) seen.add(id);
		result.push(item);
	}
	return result;
}

export function mapEvidenceSnapshot(ev: EvidenceSnapshot): EvidenceDto {
	return {
		source: ev.source,
		formula: ev.formula,
		relatedObservations: (ev.relatedObservations ?? []).map((obs) => ({
			variable: {
				id: obs.variable.id,
				code: obs.variable.code,
				valueType: (obs.variable.valueType ?? "Categorical") as VariableValueType,
			},
			value: snapshotValueToPrimitive(obs.value) ?? "",
		})),
		missingVariables: (ev.missingVariables ?? []).map((mv) => ({
			id: mv.id,
			name: mv.name,
			code: mv.code,
			valueType: mv.valueType as VariableValueType | undefined,
		})),
		evaluatedValue: toEvaluatedBoolean(ev.evaluatedValue),
		score: ev.score ?? undefined,
	};
}

/**
 * Map the immutable `Diagnosis` snapshot returned by the clinical service to
 * the flat view model consumed by the diagnose result screen.
 */
export function mapDiagnosisSnapshotToResult(
	snapshot: DiagnosisSnapshot
): DiagnosisResultDto {
	const picture = snapshot.clinicalPicture ?? {};
	const result = snapshot.diagnosisResult;

	const metricsSeverityDiagnosis: MetricSeverityDiagnosisDto[] = (
		result.metricsSeverityDiagnosis ?? []
	).map((metric) => ({
		code: metric.code,
		kind: metric.kind,
		severity: metric.severity,
		treatmentSite: metric.treatmentSite,
		score: metric.score ?? null,
		majorMatched: metric.majorMatched ?? null,
		minorMatched: metric.minorMatched ?? null,
		evidences: (metric.evidences ?? []).map(mapEvidenceSnapshot),
	}));

	const protocols: TreatmentProtocolDto[] = uniqueById(result.protocols).map(
		(protocol) => ({
			id: protocol.id,
			severity: protocol.severity,
			treatmentSite: protocol.treatmentSite,
			medicines: protocol.medicines ?? [],
			pathogens: protocol.pathogens ?? [],
			criteria: (protocol.criteria ?? []).map((criterion) => ({
				id: criterion.id,
				name: criterion.name,
				formula: criterion.formula,
			})),
		})
	);

	return {
		diagnosisId: snapshot.id,
		severity: result.severity,
		treatmentSite: result.treatmentSite,
		egfr: result.egfr ?? null,
		metricsSeverityDiagnosis,
		worthSuspected: uniqueById(result.worthSuspected),
		heavySuspected: uniqueById(result.heavySuspected),
		evidences: (result.evidences ?? []).map(mapEvidenceSnapshot),
		missingVariables: uniqueById(result.missingVariables).map((mv) => ({
			id: mv.id,
			name: mv.name,
			code: mv.code,
			valueType: mv.valueType as VariableValueType | undefined,
		})),
		isPatientPregnantOrInLactationPhase:
			result.isPatientPregnantOrInLactationPhase,
		otherInfections: picture.otherInfections ?? [],
		microbialTestResults: (result.microbialTestResults ?? []).map((item) => ({
			sampleType: item.sampleType,
			category: item.category as MicCategory,
			pathogen: item.pathogen,
			antibiotics: item.antibiotics ?? [],
		})),
		allergy: {
			type: (picture.allergy?.type ?? "No") as AllergyType,
			allergicAntibiotics: picture.allergy?.allergicAntibiotics ?? [],
			otherAllergy: picture.allergy?.otherAllergy ?? null,
		},
		protocols,
	};
}
