const mockQuery = jest.fn();

jest.mock('../../database', () => ({
  pool: {
    query: (...args: any[]) => mockQuery(...args),
  },
}));

jest.mock('../../applicants/applicants.service', () => ({
  ApplicantsService: {
    findOne: jest.fn(),
    applyJob: (...args: any[]) =>
      ApplicationsService.applyJob(
        ...(args as Parameters<typeof ApplicationsService.applyJob>),
      ),
  },
}));

jest.mock('../documents/documents.service', () => ({
  DocumentsService: {
    getNextBatchNumber: jest.fn().mockResolvedValue(1),
    batchLogDocumentAuditRecords: jest.fn().mockResolvedValue(undefined),
  },
}));

import { ApplicationsService } from './applications.service';
import { applyJob } from './applications.controller';
import { ApplicantsService } from '../../applicants/applicants.service';

describe('Jobseeker application submission (reapplication disabled)', () => {
  beforeEach(() => {
    mockQuery.mockReset();
    jest.clearAllMocks();
  });

  it('rejects reapplication attempts for an already-applied or EXCLUDED vacancy with 409 and performs zero writes', async () => {
    for (const existingStatus of ['Excluded', 'Disqualified', 'Pending']) {
      mockQuery.mockReset();
      mockQuery
        .mockResolvedValueOnce({
          rows: [{ applicant_number: '2026-0001', other_information: {} }],
        })
        .mockResolvedValueOnce({
          rows: [{ id: 'app-1', status: existingStatus }],
        });

      await expect(
        ApplicationsService.applyJob(42, 'Guidance Counselor I', 'cluster-1'),
      ).rejects.toMatchObject({ status: 409 });

      const sqlCalls = mockQuery.mock.calls.map((c) => String(c[0]));
      expect(
        sqlCalls.some((sql) => /\b(INSERT|UPDATE|DELETE)\b/i.test(sql)),
      ).toBe(false);
    }
  });

  it('controller returns 409 JSON error when applicant already applied or was excluded', async () => {
    (ApplicantsService.findOne as jest.Mock).mockResolvedValueOnce({
      id: 42,
      educational_background: [
        { level: 'SECONDARY', school: 'High School' },
        { level: 'COLLEGE', school: 'State University' },
      ],
      questionnaire_responses: {
        '34a': 'No',
        '34b': 'No',
        '35a': 'No',
        '35b': 'No',
        '36': 'No',
        '37': 'No',
        '38a': 'No',
        '38b': 'No',
        '39': 'No',
        '40a': 'No',
        '40b': 'No',
        '40b_ethnic': 'No',
        '40c': 'No',
      },
      other_information: {
        references: [
          { name: 'Ref 1', address: 'Addr 1', telephone: '09171111111' },
          { name: 'Ref 2', address: 'Addr 2', telephone: '09172222222' },
          { name: 'Ref 3', address: 'Addr 3', telephone: '09173333333' },
        ],
        governmentId: {
          type: 'PhilSys',
          idNo: '1234-5678',
          datePlace: 'Manila',
        },
      },
    });

    mockQuery
      .mockResolvedValueOnce({
        rows: [{ applicant_number: '2026-0001', other_information: {} }],
      })
      .mockResolvedValueOnce({
        rows: [{ id: 'app-excluded' }],
      });

    const json = jest.fn();
    const status = jest.fn(() => ({ json }));

    await applyJob(
      {
        body: {
          applicantId: 42,
          jobTitle: 'Guidance Counselor I',
          positionId: 'cluster-1',
        },
      } as any,
      { status, json } as any,
    );

    expect(status).toHaveBeenCalledWith(409);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('already applied'),
      }),
    );
  });

  it('allows first-time application when no prior application exists for the job cluster', async () => {
    mockQuery
      .mockResolvedValueOnce({
        rows: [{ applicant_number: '2026-0001', other_information: {} }],
      })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({
        rows: [
          {
            id: 'new-app-id',
            applicant_id: '42',
            job_cluster_id: 'cluster-2',
            status: 'Pending',
          },
        ],
      });

    const result = await ApplicationsService.applyJob(
      42,
      'Guidance Counselor II',
      'cluster-2',
    );

    expect(result).toMatchObject({
      id: 'new-app-id',
      status: 'Pending',
      job_cluster_id: 'cluster-2',
    });
    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO applications'),
      expect.arrayContaining(['42', 'cluster-2']),
    );
  });
});
