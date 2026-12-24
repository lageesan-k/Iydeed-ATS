import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { PublicJobsController } from './public-jobs.controller';
import { PublicJobsService } from './public-jobs.service';

describe('PublicJobsController', () => {
  let app: INestApplication<App>;
  const search = jest.fn().mockResolvedValue({
    items: [],
    total: 0,
    page: 1,
    pageSize: 20,
    sort: 'deadlineSoonest',
  });
  const getDetails = jest.fn().mockResolvedValue({
    id: '00000000-0000-4000-8000-000000000001',
    acceptingApplications: true,
  });

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [PublicJobsController],
      providers: [{ provide: PublicJobsService, useValue: { search, getDetails } }],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('v1');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('serves repeated query values without authentication', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/jobs?sort=deadlineSoonest&location=Colombo&location=Kandy')
      .expect(200);

    expect(response.body).toEqual({
      items: [],
      total: 0,
      page: 1,
      pageSize: 20,
      sort: 'deadlineSoonest',
    });
    expect(search).toHaveBeenCalledWith(
      expect.objectContaining({
        sort: 'deadlineSoonest',
        location: ['Colombo', 'Kandy'],
      }),
    );
  });

  it('rejects invalid public search filters', async () => {
    await request(app.getHttpServer())
      .get('/v1/jobs?sort=deadlineSoonest&workMode=TELEPORT')
      .expect(400);
  });

  it('serves a public job detail to a signed-out request', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/jobs/00000000-0000-4000-8000-000000000001')
      .expect(200);

    expect(response.body.id).toBe('00000000-0000-4000-8000-000000000001');
    expect(response.body.acceptingApplications).toBe(true);
    expect(getDetails).toHaveBeenCalledWith('00000000-0000-4000-8000-000000000001');
  });

  it('validates detail route identifiers as UUIDs', async () => {
    await request(app.getHttpServer()).get('/v1/jobs/not-a-uuid').expect(400);
  });
});
