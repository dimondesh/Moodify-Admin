import { ListPlus, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { axiosInstance } from "@/lib/axios";
import { cn } from "@/lib/utils";
import { statusStyles } from "./statusStyles";

interface ServiceHealth {
  ok: boolean;
  /** badArl, noCredits or badKey. */
  reason: string | null;
  since: string | null;
}

interface AlbumRequestsGate {
  /** The admin's switch. */
  enabled: boolean;
  /** What users get: also false while a service is down. */
  open: boolean;
  services: Record<"deezer" | "gemini", ServiceHealth>;
}

const URL = "/admin/album-requests";

/** Whether users can add albums by Spotify links. */
const AlbumRequestsCard = () => {
  const { t, i18n } = useTranslation();
  const [gate, setGate] = useState<AlbumRequestsGate | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState<"switch" | "check" | null>(null);

  useEffect(() => {
    axiosInstance
      .get<AlbumRequestsGate>(URL)
      .then((res) => setGate(res.data))
      .catch(() => setFailed(true));
  }, []);

  const run = async (
    action: "switch" | "check",
    request: () => Promise<{ data: AlbumRequestsGate }>,
  ) => {
    setBusy(action);
    try {
      setGate((await request()).data);
    } catch {
      toast.error(t("admin.albumRequests.error"));
    } finally {
      setBusy(null);
    }
  };

  const state = !gate
    ? failed
      ? "loadError"
      : "loading"
    : gate.open
      ? "open"
      : gate.enabled
        ? "autoClosed"
        : "closed";

  return (
    <Card className="bg-[#1a1a1a] border-[#2a2a2a]">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">
          {t("admin.albumRequests.title")}
        </CardTitle>
        <ListPlus className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <Label htmlFor="album-requests-enabled">
            {t("admin.albumRequests.switch")}
          </Label>
          <Switch
            id="album-requests-enabled"
            checked={gate?.enabled ?? false}
            disabled={!gate || busy !== null}
            onCheckedChange={(enabled) =>
              void run("switch", () => axiosInstance.put(URL, { enabled }))
            }
          />
        </div>
        <p
          role="status"
          className={cn(
            "text-sm text-muted-foreground",
            state === "autoClosed" && "text-red-400",
          )}
        >
          {t(`admin.albumRequests.state.${state}`)}
        </p>
        {gate && (
          <ul className="space-y-2 text-sm">
            {(["deezer", "gemini"] as const).map((name) => {
              const { ok, reason, since } = gate.services[name];
              return (
                <li key={name} className="flex justify-between gap-4">
                  <span>{name === "deezer" ? "Deezer" : "Gemini"}</span>
                  <span className="text-right">
                    <Badge
                      variant="outline"
                      className={cn(
                        "whitespace-normal",
                        statusStyles[ok ? "online" : "offline"],
                      )}
                    >
                      {ok
                        ? t("admin.albumRequests.serviceOk")
                        : t(`admin.albumRequests.reason.${reason}`)}
                    </Badge>
                    {!ok && since && (
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {t("admin.albumRequests.since", {
                          date: new Date(since).toLocaleString(i18n.language, {
                            dateStyle: "short",
                            timeStyle: "short",
                          }),
                        })}
                      </span>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
        <Button
          size="sm"
          variant="outline"
          disabled={!gate || busy !== null}
          onClick={() =>
            void run("check", () => axiosInstance.post(`${URL}/check`))
          }
        >
          <RefreshCw className={cn(busy === "check" && "animate-spin")} />
          {t("admin.albumRequests.check")}
        </Button>
      </CardContent>
    </Card>
  );
};

export default AlbumRequestsCard;
