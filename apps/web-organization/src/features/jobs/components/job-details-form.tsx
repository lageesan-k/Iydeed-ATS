'use client';

import { useState } from 'react';
import { Button, Checkbox, Input, Select, Textarea } from '@iydeed/ui';
import { Briefcase, ClipboardCheck, Clock3, FileText, ListChecks, Wrench } from 'lucide-react';
import type { EmploymentType, JobCategory, SaveJobDetailsRequest, WorkMode } from '../types';

export type JobDetailsFormValues = Omit<
  SaveJobDetailsRequest,
  'numberOfVacancies' | 'salaryMinimum' | 'salaryMaximum'
> & {
  numberOfVacancies: string;
  salaryMinimum: string;
  salaryMaximum: string;
};

type JobDetailsFormProps = {
  initialValues: JobDetailsFormValues;
  isExistingDraft: boolean;
  saving: boolean;
  onSave: (details: SaveJobDetailsRequest) => void;
  onUpdate: (details: SaveJobDetailsRequest) => void;
};

type FormField = keyof JobDetailsFormValues;
type FieldErrors = Partial<Record<FormField, string>>;

const categories: JobCategory[] = [
  'Design',
  'Software Engineering',
  'Marketing',
  'Sales',
  'Finance',
  'Human Resources',
  'Operations',
  'Other',
];

const workModes: { value: WorkMode; label: string }[] = [
  { value: 'ON_SITE', label: 'On-site' },
  { value: 'REMOTE', label: 'Remote' },
  { value: 'HYBRID', label: 'Hybrid' },
];

const employmentTypes: { value: EmploymentType; label: string }[] = [
  { value: 'FULL_TIME', label: 'Full-time' },
  { value: 'PART_TIME', label: 'Part-time' },
  { value: 'CONTRACT', label: 'Contract' },
  { value: 'INTERNSHIP', label: 'Internship' },
];

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createEmptyJobDetails(): JobDetailsFormValues {
  return {
    title: '',
    category: '' as JobCategory,
    location: '',
    workMode: '' as WorkMode,
    employmentType: '' as EmploymentType,
    numberOfVacancies: '1',
    salaryMinimum: '',
    salaryMaximum: '',
    showSalaryToJobSeekers: false,
    summary: '',
    responsibilities: '',
    requiredQualifications: '',
    requiredSkills: '',
    requiredExperience: '',
    applicationDeadline: '',
  };
}

export function toJobDetailsFormValues(details: SaveJobDetailsRequest): JobDetailsFormValues {
  return {
    title: details.title,
    category: details.category,
    location: details.location,
    workMode: details.workMode,
    employmentType: details.employmentType,
    numberOfVacancies: String(details.numberOfVacancies),
    salaryMinimum: details.salaryMinimum === null ? '' : String(details.salaryMinimum),
    salaryMaximum: details.salaryMaximum === null ? '' : String(details.salaryMaximum),
    showSalaryToJobSeekers: details.showSalaryToJobSeekers,
    summary: details.summary,
    responsibilities: details.responsibilities,
    requiredQualifications: details.requiredQualifications,
    requiredSkills: details.requiredSkills,
    requiredExperience: details.requiredExperience,
    applicationDeadline: details.applicationDeadline.slice(0, 10),
  };
}

export function JobDetailsForm({
  initialValues,
  isExistingDraft,
  saving,
  onSave,
  onUpdate,
}: JobDetailsFormProps) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<FieldErrors>({});

  function updateField<Field extends FormField>(field: Field, value: JobDetailsFormValues[Field]) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function submitValues(onSubmit: JobDetailsFormProps['onSave']) {
    const nextErrors: FieldErrors = {};
    if (!values.title.trim()) nextErrors.title = 'Enter a job title.';
    if (!values.category) nextErrors.category = 'Choose a job category.';
    if (!values.location.trim()) nextErrors.location = 'Enter a location.';
    if (!values.workMode) nextErrors.workMode = 'Choose a work mode.';
    if (!values.employmentType) nextErrors.employmentType = 'Choose an employment type.';

    const vacancies = Number(values.numberOfVacancies);
    if (!values.numberOfVacancies || !Number.isInteger(vacancies) || vacancies < 1) {
      nextErrors.numberOfVacancies = 'Enter at least 1 vacancy.';
    }

    const minimum = values.salaryMinimum === '' ? null : Number(values.salaryMinimum);
    const maximum = values.salaryMaximum === '' ? null : Number(values.salaryMaximum);
    if (minimum !== null && (!Number.isFinite(minimum) || minimum < 0)) {
      nextErrors.salaryMinimum = 'Enter a valid non-negative salary.';
    }
    if (maximum !== null && (!Number.isFinite(maximum) || maximum < 0)) {
      nextErrors.salaryMaximum = 'Enter a valid non-negative salary.';
    }
    if (minimum !== null && maximum !== null && maximum < minimum) {
      nextErrors.salaryMaximum = 'Maximum salary cannot be below minimum salary.';
    }

    if (!values.applicationDeadline) {
      nextErrors.applicationDeadline = 'Choose an application deadline.';
    } else if (values.applicationDeadline <= getTodayDate()) {
      nextErrors.applicationDeadline = 'The deadline must be in the future.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({
      ...values,
      numberOfVacancies: vacancies,
      salaryMinimum: minimum,
      salaryMaximum: maximum,
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitValues(onSave);
  }

  return (
    <form id="job-details-form" className="space-y-4" noValidate onSubmit={handleSubmit}>
      <section
        className="space-y-5 rounded-card border border-border bg-bg-card p-4 shadow-card sm:p-5 md:p-6"
        aria-labelledby="job-information-heading"
      >
        <div className="flex items-center gap-2">
          <Briefcase size={18} strokeWidth={1.75} aria-hidden="true" />
          <h2 id="job-information-heading" className="text-section-heading text-text-body">
            Job Information
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="min-w-0 sm:col-span-1 lg:col-span-3">
            <Input
              label="Job title"
              name="title"
              autoComplete="off"
              required
              value={values.title}
              error={errors.title}
              onChange={(event) => updateField('title', event.target.value)}
            />
          </div>
          <div className="min-w-0 sm:col-span-1 lg:col-span-3">
            <Select
              label="Job category"
              name="category"
              required
              placeholder="Select a category"
              options={categories.map((category) => ({ value: category, label: category }))}
              value={values.category}
              error={errors.category}
              onChange={(event) => updateField('category', event.target.value as JobCategory)}
            />
          </div>
          <div className="min-w-0 sm:col-span-1 lg:col-span-2">
            <Input
              label="Location"
              name="location"
              autoComplete="address-level2"
              required
              value={values.location}
              error={errors.location}
              onChange={(event) => updateField('location', event.target.value)}
            />
          </div>
          <div className="min-w-0 sm:col-span-1 lg:col-span-2">
            <Select
              label="Employment type"
              name="employmentType"
              required
              placeholder="Select an employment type"
              options={employmentTypes}
              value={values.employmentType}
              error={errors.employmentType}
              onChange={(event) =>
                updateField('employmentType', event.target.value as EmploymentType)
              }
            />
          </div>
          <div className="min-w-0 sm:col-span-1 lg:col-span-2">
            <Select
              label="Work mode"
              name="workMode"
              required
              placeholder="Select a work mode"
              options={workModes}
              value={values.workMode}
              error={errors.workMode}
              onChange={(event) => updateField('workMode', event.target.value as WorkMode)}
            />
          </div>
          <div className="min-w-0 sm:col-span-1 lg:col-span-2">
            <Input
              label="Minimum salary"
              name="salaryMinimum"
              type="number"
              min="0"
              step="0.01"
              value={values.salaryMinimum}
              error={errors.salaryMinimum}
              onChange={(event) => updateField('salaryMinimum', event.target.value)}
            />
          </div>
          <div className="min-w-0 sm:col-span-1 lg:col-span-2">
            <Input
              label="Maximum salary"
              name="salaryMaximum"
              type="number"
              min="0"
              step="0.01"
              value={values.salaryMaximum}
              error={errors.salaryMaximum}
              onChange={(event) => updateField('salaryMaximum', event.target.value)}
            />
          </div>
          <div className="col-span-full flex items-end sm:col-span-2 lg:col-span-2">
            <Checkbox
              label="Show salary to job seekers"
              name="showSalaryToJobSeekers"
              checked={values.showSalaryToJobSeekers}
              onChange={(event) => updateField('showSalaryToJobSeekers', event.target.checked)}
            />
          </div>
          <div className="min-w-0 sm:col-span-1 lg:col-span-3">
            <Input
              label="Application deadline"
              name="applicationDeadline"
              type="date"
              required
              value={values.applicationDeadline}
              error={errors.applicationDeadline}
              onChange={(event) => updateField('applicationDeadline', event.target.value)}
            />
          </div>
          <div className="min-w-0 sm:col-span-1 lg:col-span-3">
            <Input
              label="Number of vacancies"
              name="numberOfVacancies"
              type="number"
              min="1"
              step="1"
              required
              value={values.numberOfVacancies}
              error={errors.numberOfVacancies}
              onChange={(event) => updateField('numberOfVacancies', event.target.value)}
            />
          </div>
        </div>
      </section>

      <section
        className="space-y-4 rounded-card border border-border bg-bg-card p-4 shadow-card sm:p-5 md:p-6"
        aria-labelledby="job-description-heading"
      >
        <div className="flex items-center gap-2">
          <FileText size={18} strokeWidth={1.75} aria-hidden="true" />
          <h2 id="job-description-heading" className="text-section-heading text-text-body">
            Job Description
          </h2>
        </div>
        <Textarea
          label="Summary"
          name="summary"
          rows={3}
          value={values.summary}
          onChange={(event) => updateField('summary', event.target.value)}
        />
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <article className="space-y-4 rounded-card border border-border bg-bg-card p-4 shadow-card sm:p-5 md:p-6">
          <div className="flex items-center gap-2">
            <ListChecks size={18} strokeWidth={1.75} aria-hidden="true" />
            <h2 className="text-section-heading text-text-body">Responsibilities</h2>
          </div>
          <Textarea
            label="Responsibilities"
            name="responsibilities"
            rows={5}
            value={values.responsibilities}
            onChange={(event) => updateField('responsibilities', event.target.value)}
          />
        </article>
        <article className="space-y-4 rounded-card border border-border bg-bg-card p-4 shadow-card sm:p-5 md:p-6">
          <div className="flex items-center gap-2">
            <ClipboardCheck size={18} strokeWidth={1.75} aria-hidden="true" />
            <h2 className="text-section-heading text-text-body">Requirements</h2>
          </div>
          <Textarea
            label="Required qualifications"
            name="requiredQualifications"
            rows={5}
            value={values.requiredQualifications}
            onChange={(event) => updateField('requiredQualifications', event.target.value)}
          />
        </article>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <article className="space-y-4 rounded-card border border-border bg-bg-card p-4 shadow-card sm:p-5 md:p-6">
          <div className="flex items-center gap-2">
            <Wrench size={18} strokeWidth={1.75} aria-hidden="true" />
            <h2 className="text-section-heading text-text-body">Required skills</h2>
          </div>
          <Textarea
            label="Required skills"
            name="requiredSkills"
            rows={5}
            value={values.requiredSkills}
            onChange={(event) => updateField('requiredSkills', event.target.value)}
          />
        </article>
        <article className="space-y-4 rounded-card border border-border bg-bg-card p-4 shadow-card sm:p-5 md:p-6">
          <div className="flex items-center gap-2">
            <Clock3 size={18} strokeWidth={1.75} aria-hidden="true" />
            <h2 className="text-section-heading text-text-body">Required experience</h2>
          </div>
          <Textarea
            label="Required experience"
            name="requiredExperience"
            rows={5}
            value={values.requiredExperience}
            onChange={(event) => updateField('requiredExperience', event.target.value)}
          />
        </article>
      </section>

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-5 sm:flex-row sm:justify-end">
        <Button
          type="submit"
          variant="secondary"
          className="w-full sm:w-auto"
          loading={saving}
          loadingLabel="Saving draft..."
        >
          {isExistingDraft ? 'Save draft' : 'Save as Draft'}
        </Button>
        {isExistingDraft && (
          <Button
            type="button"
            variant="secondary"
            className="w-full sm:w-auto"
            loading={saving}
            loadingLabel="Updating draft..."
            onClick={() => submitValues(onUpdate)}
          >
            Update draft
          </Button>
        )}
        <Button
          type="submit"
          className="w-full sm:w-auto"
          loading={saving}
          loadingLabel="Saving draft..."
        >
          Save and continue
        </Button>
      </div>
    </form>
  );
}
