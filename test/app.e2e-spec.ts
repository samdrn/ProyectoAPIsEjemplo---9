import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Clinica API (e2e)', () => {
  let app: INestApplication;
  let adminToken: string;

  beforeAll(async () => {
    process.env.JWT_SECRET = 'test_secret';
    process.env.SEED_ON_BOOTSTRAP = 'true';
    process.env.DB_HOST = process.env.DB_HOST ?? 'localhost';
    process.env.DB_PORT = process.env.DB_PORT ?? '5432';
    process.env.DB_USERNAME = process.env.DB_USERNAME ?? 'clinica_user';
    process.env.DB_PASSWORD = process.env.DB_PASSWORD ?? 'clinica_password';
    process.env.DB_DATABASE = process.env.DB_DATABASE ?? 'clinica_expedientes_test';
    process.env.DB_SYNCHRONIZE = 'true';
    process.env.DB_DROP_SCHEMA = 'true';

    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();

    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@clinica.test', password: 'Admin123!' })
      .expect(201);

    adminToken = loginResponse.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it('permite crear paciente con token admin', async () => {
    await request(app.getHttpServer())
      .post('/patients')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        documentNumber: `0614-test-${Date.now()}`,
        firstName: 'Carlos',
        lastName: 'Hernandez',
        birthDate: '1995-04-16',
        gender: 'masculino',
        phone: '7777-1234',
        address: 'San Salvador',
        chronicDiseases: 'Hipertension',
      })
      .expect(201);
  });

  it('rechaza crear paciente sin token', async () => {
    await request(app.getHttpServer())
      .post('/patients')
      .send({
        documentNumber: '0614-010101-101-2',
        firstName: 'Ana',
        lastName: 'Lopez',
        birthDate: '1998-02-20',
        gender: 'femenino',
        phone: '7777-9999',
        address: 'Santa Tecla',
      })
      .expect(401);
  });
});
