import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";

interface SearchInputProps {
  onSearch: (value: string) => void;
  placeholder?: string;
  delay?: number;
}

/** Search field with debounce: calls onSearch only after the user stops typing. */
const SearchInput = ({
  onSearch,
  placeholder,
  delay = 350,
}: SearchInputProps) => {
  const [value, setValue] = useState("");

  useEffect(() => {
    const id = window.setTimeout(() => onSearch(value.trim()), delay);
    return () => window.clearTimeout(id);
  }, [value, delay, onSearch]);

  return (
    <div className="relative w-full sm:max-w-sm">
      <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
      <Input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="pl-9 pr-9 bg-[#1a1a1a] border-[#2a2a2a] text-white"
      />
      {value && (
        <button
          type="button"
          onClick={() => setValue("")}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-white"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
};

export default SearchInput;
