import { Test, TestingModule } from '@nestjs/testing';
import { SemanticSearchController } from './semantic-search.controller.js';

describe('SemanticSearchController', () => {
  let controller: SemanticSearchController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SemanticSearchController],
    }).compile();

    controller = module.get<SemanticSearchController>(SemanticSearchController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
