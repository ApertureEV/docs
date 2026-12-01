'use client';
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
  useSearch,
  type SharedProps,
} from 'fumadocs-ui/components/dialog/search';
import { useStaticSearch } from 'fumadocs-core/search/client';
import { Search } from 'iconoir-react';
import { withBase } from '@/lib/shared';

/** Fumadocs' SearchDialogIcon, drawn with Iconoir (pulses while the index loads). */
function SearchIcon() {
  const { isLoading } = useSearch();
  return (
    <Search
      aria-hidden
      strokeWidth={1.5}
      className={isLoading ? 'size-5 text-fd-muted-foreground animate-pulse' : 'size-5 text-fd-muted-foreground'}
    />
  );
}

export default function DefaultSearchDialog(props: SharedProps) {
  // Static export: the index is a file under the basePath.
  const search = useStaticSearch({ from: withBase('/api/search') });

  return (
    <SearchDialog {...search} {...props}>
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList />
      </SearchDialogContent>
    </SearchDialog>
  );
}
