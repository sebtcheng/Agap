import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { JobCard, JobTableList } from './JobCards';

const excludedApplication = {
  id: 'app-excluded-1',
  positionId: 'cluster-1',
  title: 'Guidance Counselor I',
  position: 'Guidance Counselor I',
  location: 'REGION I',
  division: 'LA UNION',
  sg: '11',
  vacancyCount: 2,
  stage: 'EXCLUDED',
  applicationDbStatus: 'Excluded',
  reapplicationStatus: 'REJECTED',
  assessmentStatus: 'PENDING ASSESSMENT',
};

test('JobCard renders EXCLUDED and PENDING ASSESSMENT badges without Submit Reapplication', () => {
  const html = renderToStaticMarkup(
    React.createElement(
      MemoryRouter,
      null,
      React.createElement(JobCard, {
        job: excludedApplication,
        tab: 'my-applications',
        appliedJobIds: ['cluster-1'],
        savedJobIds: [],
        toggleSaveJob: () => undefined,
        handleApply: () => undefined,
      }),
    ),
  );

  assert.match(html, /EXCLUDED/);
  assert.match(html, /PENDING ASSESSMENT/);
  assert.doesNotMatch(html, /Submit Reapplication/);
  assert.doesNotMatch(html, /Reapplication Pending/);
  assert.doesNotMatch(html, /Reapplication Rejected/);
});

test('JobTableList renders EXCLUDED and PENDING ASSESSMENT without Submit Reapplication', () => {
  const html = renderToStaticMarkup(
    React.createElement(
      MemoryRouter,
      null,
      React.createElement(JobTableList, {
        jobs: [excludedApplication],
        tab: 'my-applications',
        appliedJobIds: ['cluster-1'],
        savedJobIds: [],
        toggleSaveJob: () => undefined,
        handleApply: () => undefined,
      }),
    ),
  );

  assert.match(html, /EXCLUDED/);
  assert.match(html, /PENDING ASSESSMENT/);
  assert.match(html, /APPLIED/);
  assert.doesNotMatch(html, /Submit Reapplication/);
});

test('JobCard renders APPLY NOW for an unapplied first-time vacancy', () => {
  const html = renderToStaticMarkup(
    React.createElement(
      MemoryRouter,
      null,
      React.createElement(JobCard, {
        job: {
          id: 'cluster-open',
          title: 'Guidance Counselor II',
          location: 'REGION I',
          division: 'ILOCOS NORTE',
          sg: '12',
          vacancyCount: 1,
        },
        tab: 'all-positions',
        appliedJobIds: [],
        savedJobIds: [],
        toggleSaveJob: () => undefined,
        handleApply: () => undefined,
      }),
    ),
  );

  assert.match(html, /APPLY NOW/);
});
