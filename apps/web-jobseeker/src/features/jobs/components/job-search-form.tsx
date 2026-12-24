'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Input } from '@iydeed/ui';
import { MapPin, Search } from 'lucide-react';
import { jobsHref } from '../search-url';

type JobSearchFormProps = {
  initialKeyword?: string;
  initialLocation?: string;
  initialLocationValues?: readonly string[];
  preservedParams?: readonly [string, string][];
  submitLabel?: string;
};

export function JobSearchForm({
  initialKeyword = '',
  initialLocation = '',
  initialLocationValues = [],
  preservedParams = [],
  submitLabel = 'Search Jobs',
}: JobSearchFormProps) {
  const router = useRouter();
  const [keyword, setKeyword] = useState(initialKeyword);
  const [location, setLocation] = useState(initialLocation);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parameters = new URLSearchParams();
    const trimmedKeyword = keyword.trim();
    const trimmedLocation = location.trim();
    if (trimmedKeyword) parameters.set('keyword', trimmedKeyword);
    if (trimmedLocation === initialLocation && initialLocationValues.length > 0) {
      // Keep multiple committed locations unless the user replaces the displayed value.
      for (const value of initialLocationValues) parameters.append('location', value);
    } else if (trimmedLocation) {
      parameters.set('location', trimmedLocation);
    }
    for (const [key, value] of preservedParams) parameters.append(key, value);
    router.push(jobsHref(parameters), { scroll: false });
  }

  return (
    <form
      className="flex flex-col gap-4 rounded-card border border-border bg-bg-card p-4 shadow-card sm:flex-row sm:items-end sm:p-6"
      onSubmit={handleSubmit}
    >
      <Input
        label="Keyword"
        name="keyword"
        autoComplete="off"
        placeholder="Job title or company name"
        leadingIcon={<Search size={18} strokeWidth={1.75} />}
        value={keyword}
        onChange={(event) => setKeyword(event.target.value)}
      />
      <Input
        label="Location"
        name="location"
        autoComplete="off"
        placeholder="City, country or remote"
        helperText={
          initialLocationValues.length > 1
            ? 'Multiple locations are selected. Change this value to replace them.'
            : undefined
        }
        leadingIcon={<MapPin size={18} strokeWidth={1.75} />}
        value={location}
        onChange={(event) => setLocation(event.target.value)}
      />
      <Button type="submit" className="shrink-0">
        {submitLabel}
      </Button>
    </form>
  );
}
