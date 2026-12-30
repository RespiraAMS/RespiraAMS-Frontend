"use client";

import { use, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

import { AntibioticDetail } from "@/features/manager/antibiotics/components/AntibioticDetail";
import { searchAntibiotics } from "@/features/manager/antibiotics/api";

const GUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function AntibioticDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const unwrappedParams = use(params);
    const rawParam = decodeURIComponent(unwrappedParams.id);
    const isGuid = GUID_RE.test(rawParam);

    const { data, isLoading, isError } = useQuery({
        queryKey: ["antibiotics", "resolve-name", rawParam],
        queryFn: () => searchAntibiotics(rawParam, 1, 50),
        enabled: !isGuid,
    });

    const resolvedId = useMemo(() => {
        if (isGuid) return rawParam;
        const target = rawParam.trim().toLowerCase();
        const exact = data?.items?.find(
            (item) => item.name.trim().toLowerCase() === target
        );
        return exact?.id ?? null;
    }, [isGuid, rawParam, data]);

    if (!isGuid) {
        if (isLoading) {
            return (
                <div className="flex justify-center p-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            );
        }
        if (isError || !resolvedId) {
            return (
                <div className="p-6 text-center font-medium text-destructive">
                    Không tìm thấy kháng sinh.
                </div>
            );
        }
    }

    return (
        <div className="p-6">
            <AntibioticDetail id={resolvedId ?? rawParam} readOnly />
        </div>
    );
}
