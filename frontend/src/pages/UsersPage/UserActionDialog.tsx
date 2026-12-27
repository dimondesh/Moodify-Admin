import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { axiosInstance } from "@/lib/axios";
import type { AdminUser } from "./UsersPage";

export type UserAction = {
  type: "block" | "unblock" | "delete";
  user: AdminUser;
};

/** Confirms a block, unblock or delete. Deleting asks for the user's email. */
const UserActionDialog = ({
  action,
  onClose,
  onDone,
}: {
  action: UserAction | null;
  onClose: () => void;
  onDone: () => void;
}) => {
  const { t } = useTranslation();
  const [typed, setTyped] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => setTyped(""), [action]);

  if (!action) return null;
  const { type, user } = action;
  const isDelete = type === "delete";
  const isConfirmed = !isDelete || typed.trim().toLowerCase() === user.email;

  const confirm = async () => {
    setIsBusy(true);
    try {
      if (isDelete) {
        await axiosInstance.delete(`/admin/users/${user._id}`);
      } else {
        await axiosInstance.put(`/admin/users/${user._id}/block`, {
          blocked: type === "block",
        });
      }
      toast.success(t(`admin.users.${type}Done`));
      onDone();
      onClose();
    } catch {
      toast.error(t("admin.users.actionFailed"));
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !isBusy && onClose()}>
      <DialogContent className="bg-[#1a1a1a] border-[#2a2a2a] text-white">
        <DialogHeader>
          <DialogTitle>{t(`admin.users.${type}Title`)}</DialogTitle>
          <DialogDescription className="break-words">
            {t(`admin.users.${type}Text`, { email: user.email })}
          </DialogDescription>
        </DialogHeader>
        {isDelete && (
          <Input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={user.email}
            autoComplete="off"
            className="bg-[#111] border-[#2a2a2a] text-white"
          />
        )}
        <DialogFooter>
          <Button
            variant="ghost"
            onClick={onClose}
            disabled={isBusy}
          >
            {t("admin.users.cancel")}
          </Button>
          <Button
            variant={type === "unblock" ? "secondary" : "destructive"}
            onClick={confirm}
            disabled={!isConfirmed || isBusy}
          >
            {t(`admin.users.${type}`)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default UserActionDialog;
