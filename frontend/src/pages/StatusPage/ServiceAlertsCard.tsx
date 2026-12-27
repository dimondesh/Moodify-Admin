import { Mail } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { axiosInstance } from "@/lib/axios";

const URL = "/admin/service-alerts";

/** Whether this admin gets an email when Deezer or Gemini stops working. */
const ServiceAlertsCard = () => {
  const { t } = useTranslation();
  /** Null until loaded. */
  const [enabled, setEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    axiosInstance
      .get<{ enabled: boolean }>(URL)
      .then((res) => setEnabled(res.data.enabled))
      .catch(() => toast.error(t("admin.serviceAlerts.error")));
  }, [t]);

  const toggle = async (next: boolean) => {
    const previous = enabled;
    setEnabled(next);
    try {
      await axiosInstance.put(URL, { enabled: next });
    } catch {
      setEnabled(previous);
      toast.error(t("admin.serviceAlerts.error"));
    }
  };

  return (
    <Card className="bg-[#1a1a1a] border-[#2a2a2a]">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">
          {t("admin.serviceAlerts.title")}
        </CardTitle>
        <Mail className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between gap-4">
          <Label htmlFor="service-alerts">{t("admin.serviceAlerts.switch")}</Label>
          <Switch
            id="service-alerts"
            checked={enabled ?? false}
            disabled={enabled === null}
            onCheckedChange={(next) => void toggle(next)}
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default ServiceAlertsCard;
