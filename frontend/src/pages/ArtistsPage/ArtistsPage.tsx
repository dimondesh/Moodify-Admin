import { Users2 } from "lucide-react";
import AddArtistDialog from "./AddArtistDialog";
import ArtistsTable from "./ArtistsTable";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import SearchInput from "@/components/SearchInput";

const ArtistsPage = () => {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-white flex items-center gap-2">
          <Users2 className="h-5 w-5 hidden sm:block text-orange-500" />
          {t("admin.artists.title")}
        </h2>
        <p className="text-gray-400 text-sm mt-1">
          {t("admin.artists.description")}
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          onSearch={setSearch}
          placeholder={t("admin.artists.searchPlaceholder")}
        />
        <div className="flex flex-wrap gap-2">
          <AddArtistDialog />
        </div>
      </div>
      <ArtistsTable search={search} />
    </div>
  );
};

export default ArtistsPage;
