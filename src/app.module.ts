import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { AppointmentsModule } from './appointments/appointments.module';
import { AuthModule } from './auth/auth.module';
import { ConsultationsModule } from './consultations/consultations.module';
import { InventoryModule } from './inventory/inventory.module';
import { PatientsModule } from './patients/patients.module';
import { PrescriptionsModule } from './prescriptions/prescriptions.module';
import { SeedModule } from './seed/seed.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService): TypeOrmModuleOptions => {
        const sslEnabled =
          configService.get<string>('DB_SSL', 'false') === 'true';

        const dbConfig = {
          host: configService.get<string>('DB_HOST', 'localhost'),
          port: Number(configService.get<string>('DB_PORT', '5432')),
          username: configService.get<string>(
            'DB_USERNAME',
            'clinica_user',
          ),
          password: configService.get<string>(
            'DB_PASSWORD',
            'clinica_password',
          ),
          database: configService.get<string>(
            'DB_DATABASE',
            'clinica_expedientes',
          ),
          synchronize:
            configService.get<string>('DB_SYNCHRONIZE', 'true') === 'true',
          dropSchema:
            configService.get<string>('DB_DROP_SCHEMA', 'false') === 'true',
          ssl: sslEnabled,
        };

        console.log('\n================ DATABASE CONFIG ================');
        console.log(dbConfig);
        console.log('===============================================\n');

        return {
          type: 'postgres',
          host: dbConfig.host,
          port: dbConfig.port,
          username: dbConfig.username,
          password: dbConfig.password,
          database: dbConfig.database,
          autoLoadEntities: true,
          synchronize: dbConfig.synchronize,
          dropSchema: dbConfig.dropSchema,
          ssl: sslEnabled ? { rejectUnauthorized: false } : false,
        };
      },
    }),

    AuthModule,
    UsersModule,
    PatientsModule,
    AppointmentsModule,
    ConsultationsModule,
    PrescriptionsModule,
    InventoryModule,
    SeedModule,
  ],
})
export class AppModule {}