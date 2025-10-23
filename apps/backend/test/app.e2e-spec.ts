import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Server } from 'http';
import request, { Response } from 'supertest';
import { DataSource } from 'typeorm';
import { UserRole } from '../src/entities/user-role.enum';
import { AppModule } from './../src/app.module';

// API Response Types
interface AuthResponse {
  access_token: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: UserRole;
  };
}

interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
}

interface StudentProfile extends UserProfile {
  instrument?: string;
  skillLevel?: string;
  goals?: string;
}

interface TeacherProfile extends UserProfile {
  instrument?: string;
  yearsOfExperience?: number;
  bio?: string;
}

// Test data factories
const createUserData = (role: UserRole, suffix: string = '') => ({
  firstName: `Test${suffix}`,
  lastName: `User${suffix}`,
  email: `test${suffix.toLowerCase()}@example.com`,
  password: 'password123',
  role,
});

// Type-safe response body helpers - Using type assertion functions
const assertAuthResponse = (body: unknown): AuthResponse => {
  // In a real app, you'd validate the structure here
  // For tests, we trust the API response structure
  return body as AuthResponse;
};

const assertStudentProfile = (body: unknown): StudentProfile => {
  return body as StudentProfile;
};

const assertTeacherProfile = (body: unknown): TeacherProfile => {
  return body as TeacherProfile;
};

describe('Sirius App E2E Tests', () => {
  let app: INestApplication<Server>;
  let dataSource: DataSource;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );

    await app.init();
    dataSource = app.get<DataSource>(DataSource);
  });

  beforeEach(async () => {
    // Clean database before each test
    await cleanDatabase();
  });

  afterAll(async () => {
    await app.close();
  });

  // Utility functions
  const cleanDatabase = async () => {
    const entities = dataSource.entityMetadatas;
    for (const entity of entities) {
      const repository = dataSource.getRepository(entity.name);
      await repository.query(`TRUNCATE "${entity.tableName}" CASCADE;`);
    }
  };

  const registerUser = async (role: UserRole, suffix: string = '') => {
    const userData = createUserData(role, suffix);
    const originalPassword = userData.password; // Store before sending
    const response: Response = await request(app.getHttpServer())
      .post('/auth/register')
      .send(userData);

    const authResponse = assertAuthResponse(response.body);
    return {
      userData: authResponse.user,
      response,
      originalPassword,
    };
  };

  const loginUser = async (
    email: string,
    password: string,
  ): Promise<{ response: Response; token: string }> => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password });

    const authResponse = assertAuthResponse(response.body);
    return {
      response,
      token: authResponse.access_token,
    };
  };
  describe('Authentication', () => {
    it('should register a new student', async () => {
      const userData = createUserData(UserRole.STUDENT, 'NewStudent');

      const response: Response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(userData)
        .expect(201);

      const authResponse = response.body as AuthResponse;
      expect(authResponse.user).toBeDefined();
      expect(authResponse.user.email).toBe(userData.email);
      expect(authResponse.user.role).toBe(UserRole.STUDENT);
    });

    it('should register a new teacher', async () => {
      const userData = createUserData(UserRole.TEACHER, 'NewTeacher');

      const response: Response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(userData)
        .expect(201);

      const authResponse = response.body as AuthResponse;
      expect(authResponse.user).toBeDefined();
      expect(authResponse.user.email).toBe(userData.email);
      expect(authResponse.user.role).toBe(UserRole.TEACHER);
    });

    it('should login with valid credentials', async () => {
      // First register
      const { userData, originalPassword } = await registerUser(
        UserRole.STUDENT,
        'LoginTest',
      );

      // Then login
      const response: Response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: userData.email,
          password: originalPassword,
        })
        .expect(200);

      const authResponse = response.body as AuthResponse;
      expect(authResponse.access_token).toBeDefined();
      expect(typeof authResponse.access_token).toBe('string');
    });

    it('should reject invalid login credentials', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'wrongpassword',
        })
        .expect(401);
    });

    it('should get user profile with valid token', async () => {
      // Register and login
      const { userData, originalPassword } = await registerUser(
        UserRole.STUDENT,
      );
      const loginResponse = await loginUser(userData.email, originalPassword);

      const token = loginResponse.token;

      const profileResponse: Response = await request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      const profile = profileResponse.body as UserProfile;
      expect(profile.email).toBe(userData.email);
      expect(profile.role).toBe(UserRole.STUDENT);
    });

    it('should reject profile request without token', async () => {
      await request(app.getHttpServer()).get('/auth/profile').expect(401);
    });

    it('should validate registration input', async () => {
      const invalidData = {
        firstName: '', // Invalid: empty
        lastName: 'User',
        email: 'invalid-email', // Invalid: not an email
        password: '123', // Invalid: too short
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(invalidData)
        .expect(400);
    });
  });

  describe('Students Module', () => {
    it('should require authentication for student endpoints', async () => {
      await request(app.getHttpServer()).get('/students').expect(401);
    });

    it('should get students list when authenticated', async () => {
      const { userData, originalPassword } = await registerUser(
        UserRole.STUDENT,
      );
      const loginResponse = await loginUser(userData.email, originalPassword);
      const token = loginResponse.token;

      const response = await request(app.getHttpServer())
        .get('/students')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should get student profile (me) for student role', async () => {
      const { userData, originalPassword } = await registerUser(
        UserRole.STUDENT,
      );
      const loginResponse = await loginUser(userData.email, originalPassword);
      const token = loginResponse.token;

      const response = await request(app.getHttpServer())
        .get('/students/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body).toBeDefined();
    });

    it('should reject student profile access for teacher', async () => {
      const { userData, originalPassword } = await registerUser(
        UserRole.TEACHER,
      );
      const loginResponse = await loginUser(userData.email, originalPassword);
      const token = loginResponse.token;

      await request(app.getHttpServer())
        .get('/students/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(403);
    });

    it('should update student profile', async () => {
      const { userData, originalPassword } = await registerUser(
        UserRole.STUDENT,
      );
      const loginResponse = await loginUser(userData.email, originalPassword);
      const token = loginResponse.token;

      const updateData = {
        instrument: 'Piano',
        skillLevel: 'Beginner',
        goals: 'Learn basic techniques',
      };

      const response = await request(app.getHttpServer())
        .patch('/students/me')
        .set('Authorization', `Bearer ${token}`)
        .send(updateData)
        .expect(200);

      const studentProfile = assertStudentProfile(response.body);
      expect(studentProfile.instrument).toBe(updateData.instrument);
    });
  });

  describe('Teachers Module', () => {
    it('should get teachers list when authenticated', async () => {
      const { userData, originalPassword } = await registerUser(
        UserRole.STUDENT,
      );
      const loginResponse = await loginUser(userData.email, originalPassword);
      const token = loginResponse.token;

      const response = await request(app.getHttpServer())
        .get('/teachers')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should get teacher profile (me) for teacher role', async () => {
      const { userData, originalPassword } = await registerUser(
        UserRole.TEACHER,
      );
      const loginResponse = await loginUser(userData.email, originalPassword);
      const token = loginResponse.token;

      const response = await request(app.getHttpServer())
        .get('/teachers/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body).toBeDefined();
    });

    it('should reject teacher profile access for student', async () => {
      const { userData, originalPassword } = await registerUser(
        UserRole.STUDENT,
      );
      const loginResponse = await loginUser(userData.email, originalPassword);
      const token = loginResponse.token;

      await request(app.getHttpServer())
        .get('/teachers/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(403);
    });

    it('should update teacher profile', async () => {
      const { userData, originalPassword } = await registerUser(
        UserRole.TEACHER,
      );
      const loginResponse = await loginUser(userData.email, originalPassword);
      const token = loginResponse.token;

      const updateData = {
        instrument: 'Guitar',
        yearsOfExperience: 8,
        bio: 'Experienced guitar instructor',
        hourlyRate: 75,
      };

      const response = await request(app.getHttpServer())
        .patch('/teachers/me')
        .set('Authorization', `Bearer ${token}`)
        .send(updateData)
        .expect(200);

      const teacherProfile = assertTeacherProfile(response.body);
      expect(teacherProfile.instrument).toBe(updateData.instrument);
    });

    it('should search teachers by instrument', async () => {
      const { userData, originalPassword } = await registerUser(
        UserRole.STUDENT,
      );
      const loginResponse = await loginUser(userData.email, originalPassword);
      const token = loginResponse.token;

      const response = await request(app.getHttpServer())
        .get('/teachers?instrument=Piano')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('Lessons Module', () => {
    it('should require authentication for lesson endpoints', async () => {
      await request(app.getHttpServer()).get('/lessons').expect(401);
    });

    it('should get lessons when authenticated', async () => {
      const { userData, originalPassword } = await registerUser(
        UserRole.TEACHER,
      );
      const loginResponse = await loginUser(userData.email, originalPassword);
      const token = loginResponse.token;

      const response = await request(app.getHttpServer())
        .get('/lessons')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should reject lesson creation for students', async () => {
      const { userData, originalPassword } = await registerUser(
        UserRole.STUDENT,
      );
      const loginResponse = await loginUser(userData.email, originalPassword);
      const token = loginResponse.token;

      const lessonData = {
        title: 'Piano Lesson',
        description: 'Basic techniques',
        duration: 60,
        scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        studentId: 'some-uuid',
      };

      await request(app.getHttpServer())
        .post('/lessons')
        .set('Authorization', `Bearer ${token}`)
        .send(lessonData)
        .expect(403);
    });

    it('should reject lesson request for teachers', async () => {
      const { userData, originalPassword } = await registerUser(
        UserRole.TEACHER,
      );
      const loginResponse = await loginUser(userData.email, originalPassword);
      const token = loginResponse.token;

      const requestData = {
        teacherId: 'some-uuid',
        preferredDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
        message: 'Test lesson request',
      };

      await request(app.getHttpServer())
        .post('/lessons/request')
        .set('Authorization', `Bearer ${token}`)
        .send(requestData)
        .expect(403);
    });
  });

  describe('Student-Teacher Interaction', () => {
    it('should allow student to assign teacher', async () => {
      // Create teacher
      const { userData: teacherData } = await registerUser(
        UserRole.TEACHER,
        'Teacher',
      );
      const teacherId = teacherData.id;

      // Create student
      const { userData: studentData, originalPassword: studentPassword } =
        await registerUser(UserRole.STUDENT, 'Student');
      const studentLogin = await loginUser(studentData.email, studentPassword);
      const studentToken = studentLogin.token;

      // Student assigns teacher
      const response = await request(app.getHttpServer())
        .post('/students/me/assign-teacher')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ teacherId })
        .expect(201);

      expect(response.body).toBeDefined();
    });

    it('should allow teacher to see students without teacher', async () => {
      const { userData, originalPassword } = await registerUser(
        UserRole.TEACHER,
      );
      const loginResponse = await loginUser(userData.email, originalPassword);
      const token = loginResponse.token;

      const response = await request(app.getHttpServer())
        .get('/students/without-teacher')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('Data Validation', () => {
    it('should validate UUID parameters', async () => {
      const { userData, originalPassword } = await registerUser(
        UserRole.STUDENT,
      );
      const loginResponse = await loginUser(userData.email, originalPassword);
      const token = loginResponse.token;

      await request(app.getHttpServer())
        .get('/students/invalid-uuid')
        .set('Authorization', `Bearer ${token}`)
        .expect(400);
    });

    it('should validate email format in registration', async () => {
      const invalidData = {
        firstName: 'Test',
        lastName: 'User',
        email: 'not-valid-email',
        password: 'password123',
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(invalidData)
        .expect(400);
    });

    it('should validate password length', async () => {
      const invalidData = {
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        password: '123', // Too short
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(invalidData)
        .expect(400);
    });
  });

  describe('Error Handling', () => {
    it('should prevent duplicate email registration', async () => {
      const userData = createUserData(UserRole.STUDENT, 'Duplicate');

      // First registration should succeed
      await request(app.getHttpServer())
        .post('/auth/register')
        .send(userData)
        .expect(201);

      // Second registration with same email should fail
      await request(app.getHttpServer())
        .post('/auth/register')
        .send(userData)
        .expect(409); // Conflict
    });

    it('should handle malformed JSON', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .set('Content-Type', 'application/json')
        .send('invalid json')
        .expect(400);
    });
  });
});
