import { Test, TestingModule } from '@nestjs/testing';
import { Lesson, LessonStatus, Student, Teacher } from '../entities';
import { LessonsController } from './lessons.controller';
import { LessonsService } from './lessons.service';

describe('LessonsController', () => {
  let controller: LessonsController;
  let service: LessonsService;

  const mockLesson = {
    id: '1',
    studentId: '1',
    teacherId: '1',
    startTime: new Date('2024-01-01T10:00:00Z'),
    endTime: new Date('2024-01-01T11:00:00Z'),
    notes: 'Test lesson',
    subject: 'Piano',
    status: LessonStatus.REQUESTED,
    teacher: new Teacher(),
    student: new Student(),
    createdAt: new Date(),
    updatedAt: new Date(),
    duration: 0,
    isUpcoming: false,
    isPast: false,
  } satisfies Lesson;

  const mockLessonsService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    createLesson: jest.fn(),
    requestLesson: jest.fn(),
    confirmLesson: jest.fn(),
    cancelLesson: jest.fn(),
    updateLesson: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LessonsController],
      providers: [
        {
          provide: LessonsService,
          useValue: mockLessonsService,
        },
      ],
    }).compile();

    controller = module.get<LessonsController>(LessonsController);
    service = module.get<LessonsService>(LessonsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return array of lessons', async () => {
      const findAllSpy = jest
        .spyOn(service, 'findAll')
        .mockResolvedValue([mockLesson]);

      const result = await controller.findAll();
      expect(result).toBeDefined();
      expect(findAllSpy).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a lesson', async () => {
      jest.spyOn(service, 'findOne').mockResolvedValue(mockLesson);

      const result = await controller.findOne('1');
      expect(result).toBeDefined();
      expect(service.findOne).toHaveBeenCalledWith('1');
    });
  });

  describe('createLesson', () => {
    describe('createLesson', () => {
      it('should create a lesson', async () => {
        const createDto = {
          studentId: '1',
          startTime: '2024-01-01T10:00:00Z',
          endTime: '2024-01-01T11:00:00Z',
          notes: 'New lesson',
          subject: 'Piano',
        };

        jest.spyOn(service, 'createLesson').mockResolvedValue(mockLesson);

        const result = await controller.createLesson(createDto, '1');
        expect(result).toBeDefined();
        expect(service.createLesson).toHaveBeenCalledWith(createDto, '1');
      });
    });
  });
});
