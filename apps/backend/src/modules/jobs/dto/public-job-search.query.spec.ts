import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { PublicJobSearchQueryDto } from './public-job-search.query';

describe('PublicJobSearchQueryDto', () => {
  it('accepts and trims repeated location values', async () => {
    const query = plainToInstance(PublicJobSearchQueryDto, {
      location: [' Colombo ', 'Kandy'],
      category: 'Design',
      workMode: ['HYBRID', 'REMOTE'],
    });

    const errors = await validate(query);

    expect(errors).toHaveLength(0);
    expect(query.location).toEqual(['Colombo', 'Kandy']);
    expect(query.category).toEqual(['Design']);
  });

  it('rejects unknown enum values, invalid sort, and non-canonical page numbers', async () => {
    const query = plainToInstance(PublicJobSearchQueryDto, {
      employmentType: 'HOURLY',
      sort: 'oldest',
      page: '1e2',
    });

    const errors = await validate(query);

    expect(errors.map((error) => error.property)).toEqual(
      expect.arrayContaining(['employmentType', 'sort', 'page']),
    );
  });

  it('rejects too many repeated filter values', async () => {
    const query = plainToInstance(PublicJobSearchQueryDto, {
      location: Array.from({ length: 21 }, (_, index) => `City ${index}`),
    });

    const errors = await validate(query);

    expect(errors.map((error) => error.property)).toContain('location');
  });

  it('accepts the maximum page and rejects pages beyond the bounded offset range', async () => {
    const maximumPage = plainToInstance(PublicJobSearchQueryDto, { page: '10000' });
    const outOfRangePage = plainToInstance(PublicJobSearchQueryDto, { page: '10001' });

    expect(await validate(maximumPage)).toHaveLength(0);
    expect((await validate(outOfRangePage)).map((error) => error.property)).toContain('page');
  });
});
