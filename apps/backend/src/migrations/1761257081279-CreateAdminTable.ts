import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAdminTable1761257081279 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "admins" (
                "id" uuid NOT NULL,
                "permission_level" character varying NOT NULL DEFAULT 'standard',
                "department" character varying,
                "can_manage_users" boolean NOT NULL DEFAULT true,
                "can_manage_lessons" boolean NOT NULL DEFAULT true,
                "can_view_reports" boolean NOT NULL DEFAULT true,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_admins" PRIMARY KEY ("id")
            )
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "admins"`);
  }
}
