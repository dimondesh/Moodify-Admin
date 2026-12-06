import { Inbox, SearchX } from "lucide-react";
import { useTranslation } from "react-i18next";

interface EmptyStateProps {
  /** Active search query; when set, shows the "nothing found" variant. */
  search?: string;
  /** Text for the plain (no search) empty list. */
  emptyText: string;
}

const EmptyState = ({ search, emptyText }: EmptyStateProps) => {
  const { t } = useTranslation();
  const Icon = search ? SearchX : Inbox;

  return (
    <div className="flex flex-col items-center justify-center gap-2 py-12 px-4 text-center">
      <Icon className="size-10 text-gray-500" />
      <p className="text-white font-medium">
        {search ? t("search.noResults") : emptyText}
      </p>
      {search && (
        <p className="text-sm text-gray-400 max-w-sm break-words">
          {t("search.noResultsHint", { query: search })}
        </p>
      )}
    </div>
  );
};

export default EmptyState;
