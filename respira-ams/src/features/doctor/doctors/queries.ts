import { useQuery } from "@tanstack/react-query";
import { getDoctorByAccountId, getDoctorDetail, getSubordinateDoctors } from "./api";
import { DoctorSubordinatesParams } from "./types";

export const doctorKeys = {
    all: ["doctors"] as const,
    subordinates: () => [...doctorKeys.all, "subordinates"] as const,
    subordinateList: (params: DoctorSubordinatesParams) =>
        [...doctorKeys.subordinates(), params] as const,
    details: () => [...doctorKeys.all, "detail"] as const,
    detail: (doctorId: string) => [...doctorKeys.details(), doctorId] as const,
    byAccount: (accountId: string) => [...doctorKeys.all, "by-account", accountId] as const,
};

export function useSubordinateDoctors(params: DoctorSubordinatesParams) {
    return useQuery({
        queryKey: doctorKeys.subordinateList(params),
        queryFn: () => getSubordinateDoctors(params),
    });
}

export function useDoctorDetailModal(
    doctorId: string | null,
    options?: { enabled?: boolean }
) {
    return useQuery({
        queryKey: doctorKeys.detail(doctorId || ""),
        queryFn: () => getDoctorDetail(doctorId as string),
        enabled: (options?.enabled ?? true) && !!doctorId,
    });
}

/**
 * Resolve a doctor profile by its linked account id. Treatment plans store the
 * doctor's account id (from the JWT subject), not the profile id.
 */
export function useDoctorByAccountId(
    accountId: string | null | undefined,
    options?: { enabled?: boolean }
) {
    return useQuery({
        queryKey: doctorKeys.byAccount(accountId || ""),
        queryFn: () => getDoctorByAccountId(accountId as string),
        enabled: (options?.enabled ?? true) && !!accountId,
        staleTime: 5 * 60 * 1000,
        retry: 1,
    });
}