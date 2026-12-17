'use client';

import { useState, type FormEvent } from 'react';
import { CalendarCheck, Check, Gift, List, Lock, Star } from 'lucide-react';
import { Checkbox, DatePicker, Input, Select, Textarea } from '@iydeed/ui';
import type {
  EmploymentType,
  ExperienceLevel,
  JobCategory,
  SaveJobDetailsRequest,
  WorkMode,
} from '../types';
import { ListCard } from './list-card';

// Which button submitted the form: a draft saves as-is, continue needs every required field.
export type SaveIntent = 'draft' | 'continue';

// The form keeps every field as text; an empty choice is ''.
export type JobDetailsFormValues = Omit<
  SaveJobDetailsRequest,
  | 'category'
  | 'workMode'
  | 'employmentType'
  | 'requiredExperience'
  | 'applicationDeadline'
  | 'numberOfVacancies'
  | 'salaryMinimum'
  | 'salaryMaximum'
> & {
  category: JobCategory | '';
  workMode: WorkMode | '';
  employmentType: EmploymentType | '';
  requiredExperience: ExperienceLevel | '';
  applicationDeadline: string;
  numberOfVacancies: string;
  salaryMinimum: string;
  salaryMaximum: string;
};

type FormField = keyof JobDetailsFormValues;
export type JobDetailsFieldErrors = Partial<Record<FormField, string>>;

// Fields that come from the accepted hiring request and cannot be changed (EP-16).
export type LockableField =
  'title' | 'location' | 'workMode' | 'numberOfVacancies' | 'salaryMinimum' | 'salaryMaximum';

type JobDetailsFormProps = {
  // The footer and dialog buttons sit outside the form and point at it by this id.
  id: string;
  initialValues: JobDetailsFormValues;
  lockedFields?: ReadonlySet<LockableField>;
  serverErrors?: JobDetailsFieldErrors;
  onEdit?: () => void;
  onInvalid?: () => void;
  onSubmit: (details: SaveJobDetailsRequest, intent: SaveIntent) => void;
};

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

const experienceLevels: ExperienceLevel[] = [
  'No experience',
  'Less than 1 year',
  '1+ years',
  '2+ years',
  '3+ years',
  '5+ years',
  '10+ years',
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

export function createEmptyJobDetails(): JobDetailsFormValues {
  return {
    title: '',
    category: '',
    location: '',
    workMode: '',
    employmentType: '',
    numberOfVacancies: '1',
    salaryMinimum: '',
    salaryMaximum: '',
    showSalaryToJobSeekers: false,
    requiredExperience: '',
    description: '',
    responsibilities: [''],
    requirements: [''],
    preferredQualifications: [''],
    benefits: [''],
    applicationDeadline: '',
  };
}

export function toJobDetailsFormValues(details: SaveJobDetailsRequest): JobDetailsFormValues {
  return {
    title: details.title,
    category: details.category ?? '',
    location: details.location,
    workMode: details.workMode ?? '',
    employmentType: details.employmentType ?? '',
    showSalaryToJobSeekers: details.showSalaryToJobSeekers,
    requiredExperience: details.requiredExperience ?? '',
    description: details.description,
    numberOfVacancies: String(details.numberOfVacancies),
    salaryMinimum: details.salaryMinimum === null ? '' : String(details.salaryMinimum),
    salaryMaximum: details.salaryMaximum === null ? '' : String(details.salaryMaximum),
    applicationDeadline: details.applicationDeadline?.slice(0, 10) ?? '',
    // A saved draft with an empty list still shows one empty row to type in.
    responsibilities: withOneRow(details.responsibilities),
    requirements: withOneRow(details.requirements),
    preferredQualifications: withOneRow(details.preferredQualifications),
    benefits: withOneRow(details.benefits),
  };
}

function getTodayDate() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${today.getFullYear()}-${month}-${day}`;
}

function withOneRow(items: string[]) {
  return items.length > 0 ? items : [''];
}

// Checks every value that is filled in. Runs for both Save as Draft and Continue.
function validateFilledValues(values: JobDetailsFormValues): JobDetailsFieldErrors {
  const errors: JobDetailsFieldErrors = {};

  if (values.numberOfVacancies !== '') {
    const vacancies = Number(values.numberOfVacancies);
    if (!Number.isInteger(vacancies) || vacancies < 1) {
      errors.numberOfVacancies = 'Enter at least 1 open position.';
    }
  }

  const minimum = values.salaryMinimum === '' ? null : Number(values.salaryMinimum);
  const maximum = values.salaryMaximum === '' ? null : Number(values.salaryMaximum);
  if (minimum !== null && !(minimum >= 0)) errors.salaryMinimum = 'Enter a valid salary.';
  if (maximum !== null && !(maximum >= 0)) errors.salaryMaximum = 'Enter a valid salary.';
  if (minimum !== null && maximum !== null && maximum < minimum) {
    errors.salaryMaximum = 'Maximum salary cannot be below minimum salary.';
  }

  if (values.applicationDeadline && values.applicationDeadline <= getTodayDate()) {
    errors.applicationDeadline = 'The deadline must be in the future.';
  }

  return errors;
}

// The fields marked * must be filled before Continue.
function validateRequiredFields(values: JobDetailsFormValues): JobDetailsFieldErrors {
  const errors: JobDetailsFieldErrors = {};
  if (!values.title.trim()) errors.title = 'Enter a job title.';
  if (!values.category) errors.category = 'Choose a job category.';
  if (!values.location.trim()) errors.location = 'Enter a location.';
  if (!values.employmentType) errors.employmentType = 'Choose an employment type.';
  if (!values.workMode) errors.workMode = 'Choose a work mode.';
  if (!values.requiredExperience) errors.requiredExperience = 'Choose the required experience.';
  if (values.numberOfVacancies === '') errors.numberOfVacancies = 'Enter at least 1 open position.';
  if (!values.applicationDeadline) errors.applicationDeadline = 'Choose an application deadline.';
  return errors;
}

function validate(values: JobDetailsFormValues, intent: SaveIntent): JobDetailsFieldErrors {
  const required = intent === 'continue' ? validateRequiredFields(values) : {};
  return { ...required, ...validateFilledValues(values) };
}

function toRequest(values: JobDetailsFormValues): SaveJobDetailsRequest {
  return {
    ...values,
    title: values.title.trim(),
    category: values.category || null,
    location: values.location.trim(),
    workMode: values.workMode || null,
    employmentType: values.employmentType || null,
    requiredExperience: values.requiredExperience || null,
    applicationDeadline: values.applicationDeadline || null,
    numberOfVacancies: values.numberOfVacancies === '' ? 1 : Number(values.numberOfVacancies),
    salaryMinimum: values.salaryMinimum === '' ? null : Number(values.salaryMinimum),
    salaryMaximum: values.salaryMaximum === '' ? null : Number(values.salaryMaximum),
  };
}

const noLockedFields: ReadonlySet<LockableField> = new Set();

const cardClass = 'flex flex-col gap-6 rounded-card border border-border bg-bg-card p-6';

function CardHeader({ title, description }: { title: string; description: string }) {
  return (
    <header className="flex flex-col gap-1">
      <h2 className="text-card-title">{title}</h2>
      <p className="text-small text-text-secondary">{description}</p>
    </header>
  );
}

export function JobDetailsForm({
  id,
  initialValues,
  lockedFields = noLockedFields,
  serverErrors = {},
  onEdit,
  onInvalid,
  onSubmit,
}: JobDetailsFormProps) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<JobDetailsFieldErrors>({});
  const shownErrors = { ...serverErrors, ...errors };

  function update<Field extends FormField>(field: Field, value: JobDetailsFormValues[Field]) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    onEdit?.();
  }

  function lockProps(field: LockableField) {
    return lockedFields.has(field)
      ? { readOnly: true, trailing: <Lock aria-label="Locked" size={16} /> }
      : {};
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const intent: SaveIntent = submitter?.value === 'continue' ? 'continue' : 'draft';
    const nextErrors = validate(values, intent);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      onInvalid?.();
      return;
    }
    onSubmit(toRequest(values), intent);
  }

  return (
    <form className="flex flex-col gap-6" id={id} noValidate onSubmit={handleSubmit}>
      <section className={cardClass}>
        <CardHeader
          description="The basics job seekers see first. Fields marked * are needed to continue."
          title="Job Information"
        />

        <div className="grid items-start gap-x-5 gap-y-4 md:grid-cols-2">
          <Input
            {...lockProps('title')}
            error={shownErrors.title}
            label="Job Title"
            maxLength={150}
            onChange={(event) => update('title', event.target.value)}
            placeholder="e.g. Frontend Developer"
            required
            value={values.title}
          />
          <Select
            error={shownErrors.category}
            label="Job Category"
            onChange={(event) => update('category', event.target.value as JobCategory)}
            options={categories.map((category) => ({ value: category, label: category }))}
            placeholder="Choose a category"
            required
            value={values.category}
          />
        </div>

        <div className="grid items-start gap-x-5 gap-y-4 md:grid-cols-3">
          <Input
            {...lockProps('location')}
            error={shownErrors.location}
            label="Location"
            maxLength={150}
            onChange={(event) => update('location', event.target.value)}
            placeholder="e.g. Colombo, Sri Lanka"
            required
            value={values.location}
          />
          <Select
            error={shownErrors.employmentType}
            label="Employment Type"
            onChange={(event) => update('employmentType', event.target.value as EmploymentType)}
            options={employmentTypes}
            placeholder="Choose a type"
            required
            value={values.employmentType}
          />
          <Select
            disabled={lockedFields.has('workMode')}
            error={shownErrors.workMode}
            label="Work Mode"
            onChange={(event) => update('workMode', event.target.value as WorkMode)}
            options={workModes}
            placeholder="Choose a work mode"
            required
            value={values.workMode}
          />

          <Select
            error={shownErrors.requiredExperience}
            label="Required Experience"
            onChange={(event) =>
              update('requiredExperience', event.target.value as ExperienceLevel)
            }
            options={experienceLevels.map((level) => ({ value: level, label: level }))}
            placeholder="Choose experience"
            required
            value={values.requiredExperience}
          />
          <DatePicker
            error={shownErrors.applicationDeadline}
            label="Application Deadline"
            onChange={(event) => update('applicationDeadline', event.target.value)}
            required
            value={values.applicationDeadline}
          />
          <Input
            {...lockProps('numberOfVacancies')}
            error={shownErrors.numberOfVacancies}
            label="Number of Open Positions"
            min={1}
            onChange={(event) => update('numberOfVacancies', event.target.value)}
            required
            step={1}
            type="number"
            value={values.numberOfVacancies}
          />

          <fieldset className="iy-field md:col-span-2">
            <legend className="iy-field__label">Salary Range</legend>
            <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-3">
              <Input
                {...lockProps('salaryMinimum')}
                error={shownErrors.salaryMinimum}
                inputMode="decimal"
                label={<span className="sr-only">Minimum salary</span>}
                min={0}
                onChange={(event) => update('salaryMinimum', event.target.value)}
                placeholder="Minimum, e.g. 200000"
                type="number"
                value={values.salaryMinimum}
              />
              <span aria-hidden="true" className="pt-2.5 text-text-helper">
                –
              </span>
              <Input
                {...lockProps('salaryMaximum')}
                error={shownErrors.salaryMaximum}
                inputMode="decimal"
                label={<span className="sr-only">Maximum salary</span>}
                min={0}
                onChange={(event) => update('salaryMaximum', event.target.value)}
                placeholder="Maximum, e.g. 250000"
                type="number"
                value={values.salaryMaximum}
              />
            </div>
          </fieldset>
          <Input
            label="Posted Date"
            leadingIcon={<CalendarCheck size={16} />}
            readOnly
            tabIndex={-1}
            value="Generated when published"
          />
        </div>

        <Checkbox
          checked={values.showSalaryToJobSeekers}
          label="Show the salary range to job seekers"
          onChange={(event) => update('showSalaryToJobSeekers', event.target.checked)}
        />
      </section>

      <section className={cardClass}>
        <CardHeader
          description="Shown to candidates under Job Description."
          title="Job Description"
        />
        <Textarea
          label={<span className="sr-only">Job description</span>}
          maxLength={5000}
          onChange={(event) => update('description', event.target.value)}
          placeholder="Describe the role, the team and what makes this job a great fit."
          rows={5}
          value={values.description}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <ListCard
          icon={List}
          itemLabel="Responsibility"
          items={values.responsibilities}
          onChange={(items) => update('responsibilities', items)}
          placeholder="e.g. Build responsive UI features"
          title="Responsibilities"
        />
        <ListCard
          icon={Check}
          itemLabel="Requirement"
          items={values.requirements}
          onChange={(items) => update('requirements', items)}
          placeholder="e.g. 2+ years of frontend experience"
          title="Requirements"
        />
        <ListCard
          icon={Star}
          itemLabel="Qualification"
          items={values.preferredQualifications}
          onChange={(items) => update('preferredQualifications', items)}
          placeholder="e.g. Experience with Next.js"
          title="Preferred Qualifications"
        />
        <ListCard
          icon={Gift}
          itemLabel="Benefit"
          items={values.benefits}
          onChange={(items) => update('benefits', items)}
          placeholder="e.g. Hybrid work"
          title="Benefits & Perks"
        />
      </div>
    </form>
  );
}
