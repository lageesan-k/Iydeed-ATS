'use client';

import { useState } from 'react';
import {
  Avatar,
  Button,
  ConfirmDialog,
  DataTable,
  Dialog,
  FileUpload,
  Input,
  ProfileMenu,
  StatusBadge,
  Tabs,
  useToast,
} from '@iydeed/ui';
import type { DataTableColumn, StatusTone } from '@iydeed/ui';

type Applicant = {
  id: string;
  name: string;
  status: string;
  tone: StatusTone;
};

const initialApplicants: Applicant[] = [
  { id: 'applicant-1', name: 'Alex Morgan', status: 'Applied', tone: 'info' },
  { id: 'applicant-2', name: 'Priya Shah', status: 'Shortlisted', tone: 'success' },
  { id: 'applicant-3', name: 'Sam Lee', status: 'Interview', tone: 'warning' },
];

export function AccessibilityDemo() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [applicants, setApplicants] = useState(initialApplicants);
  const { showToast } = useToast();

  const columns: DataTableColumn<Applicant>[] = [
    {
      key: 'name',
      header: 'Applicant',
      accessor: (applicant) => applicant.name,
      sortable: true,
      render: (applicant) => (
        <span className="inline-flex items-center gap-[var(--space-2)]">
          <Avatar name={applicant.name} alt="" size="sm" />
          {applicant.name}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      accessor: (applicant) => applicant.status,
      sortable: true,
      render: (applicant) => <StatusBadge tone={applicant.tone}>{applicant.status}</StatusBadge>,
    },
  ];

  return (
    <section
      id="accessibility-example"
      aria-labelledby="accessibility-demo-title"
      className="mt-8 grid gap-[var(--space-4)] rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-bg-card)] p-6 shadow-[var(--shadow-card)]"
    >
      <div>
        <h2 id="accessibility-demo-title" className="m-0 text-[length:var(--text-heading-size)]">
          Keyboard and screen reader examples
        </h2>
        <p className="mb-0 mt-2 text-[var(--color-text-secondary)]">
          Use Tab and Shift+Tab to move through controls. Use arrow keys in the tabs, Enter or Space
          to activate controls, and Escape to close dialogs.
        </p>
      </div>

      <ProfileMenu
        name="Jordan Lee"
        items={[
          { label: 'Form behavior example', href: '#form-behavior-example' },
          { label: 'Shared content area', href: '#content-example' },
        ]}
      />

      <Input
        label="Search applications"
        name="application-search"
        type="search"
        placeholder="Search by applicant"
      />

      <FileUpload
        name="resume"
        label="Choose a résumé file"
        accept=".pdf,.doc,.docx"
        helperText="You can browse to select a file; dragging is optional."
      />

      <Tabs
        label="Accessibility examples"
        items={[
          {
            id: 'applicants',
            label: 'Applicants',
            content: (
              <DataTable
                rows={applicants}
                columns={columns}
                getRowId={(applicant) => applicant.id}
                pageSize={2}
                caption="Applicants and application statuses"
              />
            ),
          },
          {
            id: 'guidance',
            label: 'Keyboard guidance',
            content: (
              <p className="m-0">
                Tab moves between controls. Arrow keys move between tabs. Dialogs keep focus inside
                until dismissed.
              </p>
            ),
          },
        ]}
      />

      <div className="flex flex-wrap gap-[var(--space-2)]">
        <Button type="button" variant="outline" onClick={() => setDialogOpen(true)}>
          Open details dialog
        </Button>
        <Button
          type="button"
          onClick={() => {
            setApplicants((current) =>
              current.map((applicant) =>
                applicant.id === 'applicant-1'
                  ? { ...applicant, status: 'Shortlisted', tone: 'success' }
                  : applicant,
              ),
            );
            showToast('Applicant status updated.', { tone: 'success' });
          }}
        >
          Shortlist Alex
        </Button>
        <Button type="button" variant="danger" onClick={() => setConfirmOpen(true)}>
          Delete sample applicant
        </Button>
      </div>

      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Applicant details"
        description="This dialog demonstrates native modal focus handling."
      >
        <p className="m-0">
          Focus stays within this dialog until you close it with Escape or Close.
        </p>
      </Dialog>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete sample applicant?"
        description="This removes the sample applicant from the accessibility demo."
        confirmLabel="Delete applicant"
        danger
        onConfirm={() => {
          setApplicants((current) => current.filter((applicant) => applicant.id !== 'applicant-1'));
          showToast('Sample applicant deleted.', { tone: 'success' });
        }}
      />
    </section>
  );
}
